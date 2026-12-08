import { InMemoryApplicationRepository } from '../../src/infrastructure/mongo/InMemoryApplicationRepository.js';
import { InMemoryProjectRepository } from '../../src/infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';
import { ConsoleMailer } from '../../src/infrastructure/mail/ConsoleMailer.js';
import { GetStudentApplications } from '../../src/application/applications/GetStudentApplications.js';
import { GetProjectApplications } from '../../src/application/applications/GetProjectApplications.js';
import { DecideApplication } from '../../src/application/applications/DecideApplication.js';
import { ApplyToProject } from '../../src/application/applications/ApplyToProject.js';
import { InviteStudent } from '../../src/application/applications/InviteStudent.js';
import { RespondToInvitation } from '../../src/application/applications/RespondToInvitation.js';
import { WithdrawApplication } from '../../src/application/applications/WithdrawApplication.js';
import { BrowseProjects } from '../../src/application/projects/BrowseProjects.js';
import { SignUp } from '../../src/application/identity/SignUp.js';
import { LogIn } from '../../src/application/identity/LogIn.js';
import { VerifyEmail } from '../../src/application/identity/VerifyEmail.js';
import { ResendVerificationCode } from '../../src/application/identity/ResendVerificationCode.js';
import { RequestPasswordReset } from '../../src/application/identity/RequestPasswordReset.js';
import { ResetPassword } from '../../src/application/identity/ResetPassword.js';
import { RefreshAccessToken } from '../../src/application/identity/RefreshAccessToken.js';
import { UpdateProfile } from '../../src/application/identity/UpdateProfile.js';
import { Student } from '../../src/domain/identity/Student.js';
import { Account } from '../../src/domain/identity/Account.js';
import {
  InvalidCredentialsError,
  AccountDeactivatedError,
  InvalidTokenError,
  UnauthorizedProfileEditError,
} from '../../src/domain/identity/errors.js';
import { Application } from '../../src/domain/applications/Application.js';
import { ApplicationStatus } from '../../src/domain/applications/ApplicationStatus.js';
import { Origin } from '../../src/domain/applications/Origin.js';
import { Project } from '../../src/domain/projects/Project.js';
import { Position } from '../../src/domain/projects/Position.js';
import { ProjectStatus } from '../../src/domain/projects/ProjectStatus.js';
import {
  UnauthorizedApplicationActionError,
  PositionNotFoundError,
  PositionAlreadyFilledError,
} from '../../src/domain/applications/errors.js';
import { UnauthorizedProjectActionError } from '../../src/domain/projects/errors.js';

describe('Use Case Specifications (Phase 0 Safety Net)', () => {
  describe('Student applications listing with project hydration', () => {
    it('returns applications with matching project details and null when project is absent', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const project = new Project({
        id: 'proj-1',
        title: 'Campus Transit Map',
        description: 'Live campus shuttle tracking web platform.',
        creatorId: 'creator-1',
        requiredSkills: ['React'],
        positions: [new Position({ specialty: 'Frontend', headcount: 1 })],
      });
      await projectRepo.save(project);

      await appRepo.save(new Application({
        id: 'app-1',
        projectId: 'proj-1',
        studentId: 'student-1',
        specialty: 'Frontend',
        origin: Origin.APPLIED,
      }));
      await appRepo.save(new Application({
        id: 'app-2',
        projectId: 'missing-proj',
        studentId: 'student-1',
        specialty: 'Frontend',
        origin: Origin.INVITED,
      }));

      const useCase = new GetStudentApplications({
        applicationRepository: appRepo,
        projectRepository: projectRepo,
      });

      const results = await useCase.execute({ studentId: 'student-1' });

      expect(results).toHaveLength(2);
      expect(results.find(r => r.id === 'app-1').project.title).toBe('Campus Transit Map');
      expect(results.find(r => r.id === 'app-2').project).toBeNull();
    });
  });

  describe('SignUp deterministic PIN & ID seams', () => {
    it('dispatches deterministic verification PIN via injected pinGenerator without randomness flakiness', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const mailer = new ConsoleMailer();
      const fixedClock = { now: () => new Date('2026-12-07T10:00:00Z') };
      const signUp = new SignUp({
        studentRepository: studentRepo,
        passwordHasher: { hash: async (pw) => `hashed:${pw}` },
        mailer,
        clock: fixedClock,
        pinGenerator: () => '4242',
        idGenerator: () => 'student-fixed-1',
      });

      const student = await signUp.execute({
        name: 'Jay Barot',
        email: 'jay@dau.ac.in',
        password: 'Password123!',
        specialty: 'Frontend',
        skills: ['React'],
      });

      expect(student.id).toBe('student-fixed-1');
      expect(mailer.sentEmails).toHaveLength(1);
      expect(mailer.sentEmails[0].token).toBe('4242');
    });
  });

  describe('BrowseProjects filtering and limit boundaries', () => {
    it.each([
      [0, 20],
      [1, 1],
      [50, 50],
      [100, 50],
    ])('clamps requested page size %i to %i while excluding closed projects', async (requestedLimit, expectedLimit) => {
      let capturedLimit = null;
      let capturedStatus = null;
      const stubRepo = {
        search: async ({ limit, status }) => {
          capturedLimit = limit;
          capturedStatus = status;
          return { projects: [], nextCursor: null, total: 0 };
        },
      };
      const browse = new BrowseProjects({ projectRepository: stubRepo });

      await browse.execute({ limit: requestedLimit });

      expect(capturedLimit).toBe(expectedLimit);
      expect(capturedStatus).toBe(ProjectStatus.OPEN);
    });
  });

  describe('DecideApplication guards', () => {
    it('rejects non-creator decision attempts (Rule R2)', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      await projectRepo.save(new Project({
        id: 'proj-1',
        title: 'AI Matcher',
        description: 'Explainable student matching platform.',
        creatorId: 'owner-1',
        positions: [new Position({ specialty: 'Backend', headcount: 1 })],
      }));
      await appRepo.save(new Application({
        id: 'app-1',
        projectId: 'proj-1',
        studentId: 'student-1',
        specialty: 'Backend',
        origin: Origin.APPLIED,
      }));
      const decide = new DecideApplication({ applicationRepository: appRepo, projectRepository: projectRepo });

      await expect(
        decide.execute({ applicationId: 'app-1', creatorId: 'intruder-2', decision: 'accept' })
      ).rejects.toThrow(UnauthorizedApplicationActionError);
    });

    it('rejects invalid decision verbs', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      await projectRepo.save(new Project({
        id: 'proj-1',
        title: 'AI Matcher',
        description: 'Explainable student matching platform.',
        creatorId: 'owner-1',
        positions: [new Position({ specialty: 'Backend', headcount: 1 })],
      }));
      await appRepo.save(new Application({
        id: 'app-1',
        projectId: 'proj-1',
        studentId: 'student-1',
        specialty: 'Backend',
        origin: Origin.APPLIED,
      }));
      const decide = new DecideApplication({ applicationRepository: appRepo, projectRepository: projectRepo });

      await expect(
        decide.execute({ applicationId: 'app-1', creatorId: 'owner-1', decision: 'hold' })
      ).rejects.toThrow(/Invalid decision/i);
    });

    it('rejects deciding when application or project does not exist', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const decide = new DecideApplication({ applicationRepository: appRepo, projectRepository: projectRepo });

      await expect(
        decide.execute({ applicationId: 'missing', creatorId: 'owner-1', decision: 'accept' })
      ).rejects.toThrow(/Application not found/i);

      await appRepo.save(new Application({
        id: 'orphan-app',
        projectId: 'missing-proj',
        studentId: 'student-1',
        specialty: 'Backend',
        origin: Origin.APPLIED,
      }));
      await expect(
        decide.execute({ applicationId: 'orphan-app', creatorId: 'owner-1', decision: 'accept' })
      ).rejects.toThrow(/Project not found/i);
    });
  });

  describe('Identity use case error & boundary branches (Phase 1)', () => {
    const fixedClock = { now: () => new Date('2026-12-07T10:00:00Z') };
    const stubHasher = {
      hash: async (pw) => `hashed:${pw}`,
      compare: async (pw, hash) => `hashed:${pw}` === hash,
    };
    const stubSigner = {
      signAccessToken: (p) => `access:${p.sub}:${p.accountType}`,
      signRefreshToken: (p) => `refresh:${p.sub}`,
      verifyRefreshToken: (tok) => {
        if (tok === 'bad') throw new Error('bad token');
        return { sub: tok.replace('refresh:', '') };
      },
    };

    function makeStudent({
      id = 'stu-1',
      email = 'stu1@uni.edu',
      isEmailVerified = true,
      isActive = true,
      verificationToken = null,
      verificationTokenExpiresAt = null,
      resetPasswordToken = null,
      resetPasswordTokenExpiresAt = null,
    } = {}) {
      return new Student({
        id,
        name: 'Test Student',
        account: new Account({
          email,
          passwordHash: 'hashed:Secret123!',
          isEmailVerified,
          isActive,
          verificationToken,
          verificationTokenExpiresAt,
          resetPasswordToken,
          resetPasswordTokenExpiresAt,
        }),
      });
    }

    it.each([
      ['missing email', { email: '', password: 'Secret123!' }],
      ['missing password', { email: 'stu1@uni.edu', password: '' }],
      ['unknown email', { email: 'nobody@uni.edu', password: 'Secret123!' }],
      ['wrong password', { email: 'stu1@uni.edu', password: 'Wrong!' }],
    ])('LogIn rejects %s with InvalidCredentialsError', async (_label, creds) => {
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent());
      const login = new LogIn({ studentRepository: studentRepo, passwordHasher: stubHasher, tokenSigner: stubSigner });

      await expect(login.execute(creds)).rejects.toThrow(InvalidCredentialsError);
    });

    it('LogIn rejects deactivated accounts and auto-promotes dedicated admin emails', async () => {
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent({ id: 'deact-1', email: 'off@uni.edu', isActive: false }));
      await studentRepo.save(makeStudent({ id: 'adm-1', email: 'admin@teammatch.edu', isEmailVerified: false }));
      const login = new LogIn({ studentRepository: studentRepo, passwordHasher: stubHasher, tokenSigner: stubSigner });

      await expect(login.execute({ email: 'off@uni.edu', password: 'Secret123!' })).rejects.toThrow(AccountDeactivatedError);

      const adminRes = await login.execute({ email: 'admin@teammatch.edu', password: 'Secret123!' });
      expect(adminRes.accessToken).toBe('access:adm-1:admin');
      expect(adminRes.student.isEmailVerified).toBe(true);
    });

    it('VerifyEmail rejects missing or unmatched tokens and verifies valid student PIN', async () => {
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent({
        id: 'stu-v',
        email: 'verify@uni.edu',
        isEmailVerified: false,
        verificationToken: '1234',
        verificationTokenExpiresAt: new Date('2026-12-07T11:00:00Z'),
      }));
      const verify = new VerifyEmail({ studentRepository: studentRepo, clock: fixedClock });

      await expect(verify.execute({ token: '' })).rejects.toThrow(InvalidTokenError);
      await expect(verify.execute({ token: '9999' })).rejects.toThrow(InvalidTokenError);

      const res = await verify.execute({ email: 'verify@uni.edu', token: '1234' });
      expect(res.student.isEmailVerified).toBe(true);
    });

    it('ResendVerificationCode keeps unknown emails silent, skips verified accounts, and sends PIN for unverified ones', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const mailer = new ConsoleMailer();
      await studentRepo.save(makeStudent({ id: 'v1', email: 'v1@uni.edu', isEmailVerified: true }));
      await studentRepo.save(makeStudent({ id: 'u1', email: 'u1@uni.edu', isEmailVerified: false }));
      const resend = new ResendVerificationCode({ studentRepository: studentRepo, mailer, clock: fixedClock });

      await expect(resend.execute({ email: '' })).rejects.toThrow(InvalidCredentialsError);
      await resend.execute({ email: 'missing@uni.edu' });
      await resend.execute({ email: 'v1@uni.edu' });
      expect(mailer.sentEmails).toHaveLength(0);

      await resend.execute({ email: 'u1@uni.edu' });
      expect(mailer.sentEmails).toHaveLength(1);
      expect(mailer.sentEmails[0].token).toMatch(/^\d{4}$/);
    });

    it('RequestPasswordReset & ResetPassword cover enumeration safety, missing tokens, and hash updates', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const mailer = new ConsoleMailer();
      await studentRepo.save(makeStudent({ id: 'stu-r', email: 'reset@uni.edu' }));
      const reqReset = new RequestPasswordReset({ studentRepository: studentRepo, mailer, clock: fixedClock });
      const resetPw = new ResetPassword({ studentRepository: studentRepo, passwordHasher: stubHasher, clock: fixedClock });

      await reqReset.execute({ email: '' });
      await reqReset.execute({ email: 'unknown@uni.edu' });
      expect(mailer.sentEmails).toHaveLength(0);

      await reqReset.execute({ email: 'reset@uni.edu' });
      expect(mailer.sentEmails).toHaveLength(1);
      const token = mailer.sentEmails[0].token;

      await expect(resetPw.execute({ token: '', newPassword: 'New123!' })).rejects.toThrow(InvalidTokenError);
      await expect(resetPw.execute({ token: 'wrong-token', newPassword: 'New123!' })).rejects.toThrow(InvalidTokenError);

      await resetPw.execute({ token, newPassword: 'NewPassword123!' });
      const saved = await studentRepo.findById('stu-r');
      expect(saved.account.passwordHash).toBe('hashed:NewPassword123!');
    });

    it('RefreshAccessToken validates token presence, signatures, existence, and account active state', async () => {
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent({ id: 'active-1', email: 'act@uni.edu', isActive: true }));
      await studentRepo.save(makeStudent({ id: 'dead-1', email: 'dead@uni.edu', isActive: false }));
      const refresh = new RefreshAccessToken({ studentRepository: studentRepo, tokenSigner: stubSigner });

      await expect(refresh.execute({ refreshToken: '' })).rejects.toThrow(InvalidTokenError);
      await expect(refresh.execute({ refreshToken: 'bad' })).rejects.toThrow(InvalidTokenError);
      await expect(refresh.execute({ refreshToken: 'refresh:missing' })).rejects.toThrow(InvalidTokenError);
      await expect(refresh.execute({ refreshToken: 'refresh:dead-1' })).rejects.toThrow(AccountDeactivatedError);

      const res = await refresh.execute({ refreshToken: 'refresh:active-1' });
      expect(res.accessToken).toBe('access:active-1:student');
    });

    it('UpdateProfile enforces missing student check and Rule R2 ownership', async () => {
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent({ id: 'owner-1', email: 'own@uni.edu' }));
      const updateProfile = new UpdateProfile({ studentRepository: studentRepo });

      await expect(
        updateProfile.execute({ studentId: 'missing', requesterId: 'missing', profileData: {} })
      ).rejects.toThrow(InvalidTokenError);

      await expect(
        updateProfile.execute({ studentId: 'owner-1', requesterId: 'stranger-2', profileData: { specialty: 'ML' } })
      ).rejects.toThrow(UnauthorizedProfileEditError);
    });
  });

  describe('Applications use case error & boundary branches (Phase 1)', () => {
    function buildOpenProject({ id = 'proj-1', creatorId = 'creator-1', filled = 0, status = ProjectStatus.OPEN } = {}) {
      return new Project({
        id,
        title: 'Campus Scheduler',
        description: 'Collaborative course timetable organizer.',
        creatorId,
        positions: [new Position({ specialty: 'Backend', headcount: 1, filledCount: filled })],
        status,
      });
    }

    function buildStudent(id, verified = true) {
      return new Student({
        id,
        name: `Student ${id}`,
        account: new Account({ email: `${id}@uni.edu`, passwordHash: 'hash', isEmailVerified: verified }),
      });
    }

    it('ApplyToProject guards missing student, missing/closed project, missing position, and full position', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(buildStudent('stu-1', true));
      await projectRepo.save(buildOpenProject({ id: 'closed-1', status: ProjectStatus.CLOSED }));
      await projectRepo.save(buildOpenProject({ id: 'full-1', filled: 1 }));
      const apply = new ApplyToProject({ applicationRepository: appRepo, projectRepository: projectRepo, studentRepository: studentRepo });

      await expect(apply.execute({ projectId: 'closed-1', studentId: 'missing', specialty: 'Backend' })).rejects.toThrow(/Student not found/i);
      await expect(apply.execute({ projectId: 'missing', studentId: 'stu-1', specialty: 'Backend' })).rejects.toThrow(/Project not found/i);
      await expect(apply.execute({ projectId: 'closed-1', studentId: 'stu-1', specialty: 'Backend' })).rejects.toThrow(/closed Project/i);
      await expect(apply.execute({ projectId: 'full-1', studentId: 'stu-1', specialty: 'ML' })).rejects.toThrow(PositionNotFoundError);
      await expect(apply.execute({ projectId: 'full-1', studentId: 'stu-1', specialty: 'Backend' })).rejects.toThrow(PositionAlreadyFilledError);
    });

    it('InviteStudent guards closed projects, self-invite, unknown target student, and full positions', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(buildStudent('stu-2', true));
      await projectRepo.save(buildOpenProject({ id: 'p-closed', status: ProjectStatus.CLOSED }));
      await projectRepo.save(buildOpenProject({ id: 'p-full', filled: 1 }));
      const invite = new InviteStudent({ applicationRepository: appRepo, projectRepository: projectRepo, studentRepository: studentRepo });

      await expect(invite.execute({ projectId: 'missing', creatorId: 'creator-1', studentId: 'stu-2', specialty: 'Backend' })).rejects.toThrow(/Project not found/i);
      await expect(invite.execute({ projectId: 'p-closed', creatorId: 'creator-1', studentId: 'stu-2', specialty: 'Backend' })).rejects.toThrow(/closed Project/i);
      await expect(invite.execute({ projectId: 'p-full', creatorId: 'creator-1', studentId: 'creator-1', specialty: 'Backend' })).rejects.toThrow(/cannot invite themselves/i);
      await expect(invite.execute({ projectId: 'p-full', creatorId: 'creator-1', studentId: 'missing', specialty: 'Backend' })).rejects.toThrow(/Target student not found/i);
      await expect(invite.execute({ projectId: 'p-full', creatorId: 'creator-1', studentId: 'stu-2', specialty: 'Backend' })).rejects.toThrow(PositionAlreadyFilledError);
    });

    it('RespondToInvitation handles reject (declined_by_student) and invalid decision verbs', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const events = [];
      await projectRepo.save(buildOpenProject());
      await appRepo.save(new Application({ id: 'inv-1', projectId: 'proj-1', studentId: 'stu-2', specialty: 'Backend', origin: Origin.INVITED }));
      const respond = new RespondToInvitation({
        applicationRepository: appRepo,
        projectRepository: projectRepo,
        notificationPublisher: { publish: async (e) => events.push(e) },
      });

      await expect(respond.execute({ applicationId: 'inv-1', studentId: 'stu-2', decision: 'maybe' })).rejects.toThrow(/Invalid decision/i);

      const declined = await respond.execute({ applicationId: 'inv-1', studentId: 'stu-2', decision: 'reject' });
      expect(declined.application.status).toBe(ApplicationStatus.REJECTED);
      expect(events[0].type).toBe('INVITATION_DECLINED');
    });

    it('WithdrawApplication transitions accepted member, reopens filled project, and notifies creator', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      const events = [];
      await projectRepo.save(buildOpenProject({ filled: 1, status: ProjectStatus.FILLED }));
      await appRepo.save(new Application({
        id: 'app-acc',
        projectId: 'proj-1',
        studentId: 'stu-2',
        specialty: 'Backend',
        origin: Origin.APPLIED,
        status: ApplicationStatus.ACCEPTED,
      }));
      const withdraw = new WithdrawApplication({
        applicationRepository: appRepo,
        projectRepository: projectRepo,
        notificationPublisher: { publish: async (e) => events.push(e) },
      });

      const res = await withdraw.execute({ applicationId: 'app-acc', studentId: 'stu-2' });
      expect(res.application.status).toBe(ApplicationStatus.WITHDRAWN);
      expect(res.project.status).toBe(ProjectStatus.OPEN);
      expect(events[0]).toMatchObject({ type: 'APPLICATION_WITHDRAWN', wasAccepted: true });
    });

    it('GetProjectApplications enforces creator ownership (R2) and returns matching project apps', async () => {
      const appRepo = new InMemoryApplicationRepository();
      const projectRepo = new InMemoryProjectRepository();
      await projectRepo.save(buildOpenProject());
      await appRepo.save(new Application({ id: 'app-1', projectId: 'proj-1', studentId: 'stu-2', specialty: 'Backend', origin: Origin.APPLIED }));
      const getApps = new GetProjectApplications({ applicationRepository: appRepo, projectRepository: projectRepo });

      await expect(getApps.execute({ projectId: 'proj-1', requesterId: 'intruder' })).rejects.toThrow(UnauthorizedProjectActionError);

      const list = await getApps.execute({ projectId: 'proj-1', requesterId: 'creator-1' });
      expect(list).toHaveLength(1);
      expect(list[0].id).toBe('app-1');
    });
  });
});
