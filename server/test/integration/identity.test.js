import request from 'supertest';
import { createApp } from '../../src/http/app.js';
import { ConsoleMailer } from '../../src/infrastructure/mail/ConsoleMailer.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';

describe('Integration: Identity API (M1)', () => {
  let app;
  let mailer;
  let studentRepo;

  beforeEach(() => {
    mailer = new ConsoleMailer();
    studentRepo = new InMemoryStudentRepository();
    app = createApp({
      studentRepository: studentRepo,
      mailer,
    });
  });

  async function signupStudent(overrides = {}) {
    return request(app)
      .post('/auth/signup')
      .send({
        name: 'Bob Builder',
        email: 'bob@university.edu',
        password: 'password123',
        specialty: 'Backend',
        skills: ['Node.js', 'Docker'],
        ...overrides,
      });
  }

  it('registers a new student as unverified and dispatches a verification email', async () => {
    const signupRes = await signupStudent();

    expect(signupRes.status).toBe(201);
    expect(signupRes.body.student).toMatchObject({
      email: 'bob@university.edu',
      isEmailVerified: false,
    });
    expect(mailer.sentEmails).toHaveLength(1);
    expect(mailer.sentEmails[0].token).toBeDefined();
  });

  it('verifies a student account when given the dispatched token', async () => {
    await signupStudent();
    const token = mailer.sentEmails[0].token;

    const verifyRes = await request(app)
      .post('/auth/verify-email')
      .send({ token });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.student.isEmailVerified).toBe(true);
  });

  it('authenticates valid credentials and issues access and refresh tokens', async () => {
    await signupStudent();

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'bob@university.edu', password: 'password123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty('accessToken');
    expect(loginRes.body).toHaveProperty('refreshToken');
  });

  it('issues a new access token from a valid refresh token', async () => {
    await signupStudent();
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'bob@university.edu', password: 'password123' });

    const refreshRes = await request(app)
      .post('/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body).toHaveProperty('accessToken');
  });

  it('returns the authenticated student profile without passwordHash on GET /students/me', async () => {
    await signupStudent();
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'bob@university.edu', password: 'password123' });

    const meRes = await request(app)
      .get('/students/me')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body).toMatchObject({
      name: 'Bob Builder',
      email: 'bob@university.edu',
    });
    expect(meRes.body).not.toHaveProperty('passwordHash');
  });

  it('rejects login with wrong password (401)', async () => {
    await request(app)
      .post('/auth/signup')
      .send({
        name: 'Alice',
        email: 'alice@uni.edu',
        password: 'correct_password',
      });

    const loginRes = await request(app)
      .post('/auth/login')
      .send({
        email: 'alice@uni.edu',
        password: 'wrong_password',
      });

    expect(loginRes.status).toBe(401);
    expect(loginRes.body).toHaveProperty('error', 'Invalid email or password.');
  });

  it('R2: a Student cannot PATCH another Student profile (403)', async () => {
    // Create Student 1
    const res1 = await request(app)
      .post('/auth/signup')
      .send({ name: 'Student 1', email: 's1@uni.edu', password: 'password123' });
    const student1Id = res1.body.student.id;

    // Create Student 2
    const res2 = await request(app)
      .post('/auth/signup')
      .send({ name: 'Student 2', email: 's2@uni.edu', password: 'password123' });
    const student2Id = res2.body.student.id;

    // Log in as Student 1
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 's1@uni.edu', password: 'password123' });
    const token1 = loginRes.body.accessToken;

    // Student 1 attempts to PATCH Student 2's profile
    const patchRes = await request(app)
      .patch(`/students/${student2Id}/profile`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ specialty: 'ML' });

    // Must be rejected with 403 Forbidden under Rule R2
    expect(patchRes.status).toBe(403);
    expect(patchRes.body).toHaveProperty('rule', 'R2');

    // Student 1 updating their own profile succeeds
    const ownPatchRes = await request(app)
      .patch(`/students/${student1Id}/profile`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ specialty: 'Frontend' });

    expect(ownPatchRes.status).toBe(200);
    expect(ownPatchRes.body.profile.specialty).toBe('Frontend');
  });

  it('Privacy: public view GET /students/:id returns profile without sensitive credentials', async () => {
    const signupRes = await request(app)
      .post('/auth/signup')
      .send({
        name: 'Carol Candidate',
        email: 'carol@uni.edu',
        password: 'password123',
        specialty: 'UI/UX',
        skills: ['Figma'],
      });
    const studentId = signupRes.body.student.id;

    const publicRes = await request(app).get(`/students/${studentId}`);

    expect(publicRes.status).toBe(200);
    expect(publicRes.body.name).toBe('Carol Candidate');
    expect(publicRes.body.profile.specialty).toBe('UI/UX');
    expect(publicRes.body).not.toHaveProperty('email');
    expect(publicRes.body).not.toHaveProperty('passwordHash');
  });

  it('rejects unauthenticated requests to protected profile routes with 401', async () => {
    const res = await request(app).get('/students/me');
    expect(res.status).toBe(401);
  });

  it('sends 4-digit PIN on signup and auto-approves account on verification', async () => {
    // 1. Sign up
    const res = await request(app)
      .post('/auth/signup')
      .send({
        name: 'David Developer',
        email: 'david@uni.edu',
        password: 'password123',
      });
    expect(res.status).toBe(201);

    // 2. 4-digit PIN dispatched
    const lastEmail = mailer.sentEmails[mailer.sentEmails.length - 1];
    expect(lastEmail.token).toMatch(/^\d{4}$/);

    // 3. Resend code dispatches new 4-digit PIN
    const resendRes = await request(app)
      .post('/auth/resend-code')
      .send({ email: 'david@uni.edu' });
    expect(resendRes.status).toBe(200);

    const resentEmail = mailer.sentEmails[mailer.sentEmails.length - 1];
    expect(resentEmail.token).toMatch(/^\d{4}$/);

    // 4. Verify with 4-digit PIN
    const verifyRes = await request(app)
      .post('/auth/verify-email')
      .send({ email: 'david@uni.edu', token: resentEmail.token });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.student.isEmailVerified).toBe(true);
  });
});
