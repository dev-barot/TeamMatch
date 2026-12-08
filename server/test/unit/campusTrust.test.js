import { isCampusEmail } from '../../src/domain/identity/campusDomains.js';
import { Account } from '../../src/domain/identity/Account.js';
import { Student } from '../../src/domain/identity/Student.js';
import { Profile } from '../../src/domain/identity/Profile.js';
import { Project } from '../../src/domain/projects/Project.js';
import { Position } from '../../src/domain/projects/Position.js';
import { Application } from '../../src/domain/applications/Application.js';
import { Origin } from '../../src/domain/applications/Origin.js';
import { BrowseProjects } from '../../src/application/projects/BrowseProjects.js';
import { GetProject } from '../../src/application/projects/GetProject.js';
import { GetProjectApplications } from '../../src/application/applications/GetProjectApplications.js';
import { FindMatchedProjectsForStudent } from '../../src/application/matching/FindMatchedProjectsForStudent.js';
import { FindMatchedStudentsForProject } from '../../src/application/matching/FindMatchedStudentsForProject.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';
import { InMemoryProjectRepository } from '../../src/infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryApplicationRepository } from '../../src/infrastructure/mongo/InMemoryApplicationRepository.js';

describe('Campus Trust Domain & Hydration (Option 3)', () => {
  it.each([
    ['202512069@dau.ac.in', true],
    ['22bca126@sxca.edu.in', true],
    ['24bcp205@sot.pdpu.ac.in', true],
    ['alice@stanford.edu', true],
    ['student@statecollege.in', true],
    ['ayushi@gmail.com', false],
    ['user@outlook.com', false],
    ['not-an-email', false],
  ])('isCampusEmail(%s) -> %s', (email, expected) => {
    expect(isCampusEmail(email)).toBe(expected);
  });

  it('Account.isCampusVerified requires both email PIN verification and a campus domain', () => {
    const campusVerified = new Account({ email: 'a@dau.ac.in', passwordHash: 'h', isEmailVerified: true });
    const campusUnverified = new Account({ email: 'b@dau.ac.in', passwordHash: 'h', isEmailVerified: false });
    const gmailVerified = new Account({ email: 'c@gmail.com', passwordHash: 'h', isEmailVerified: true });

    expect(campusVerified.isCampusVerified).toBe(true);
    expect(campusUnverified.isCampusVerified).toBe(false);
    expect(gmailVerified.isCampusVerified).toBe(false);
  });

  it('Student.toPublicView exposes isCampusVerified without leaking private email', () => {
    const student = new Student({
      id: 'stu-campus',
      name: 'Dev Campus',
      account: new Account({ email: 'dev@sxca.edu.in', passwordHash: 'secret', isEmailVerified: true }),
    });

    const pub = student.toPublicView();

    expect(pub).toMatchObject({
      id: 'stu-campus',
      name: 'Dev Campus',
      isEmailVerified: true,
      isCampusVerified: true,
    });
    expect(pub).not.toHaveProperty('email');
    expect(pub).not.toHaveProperty('passwordHash');
  });

  it('BrowseProjects and GetProject hydrate creator Campus Verified status without leaking email', async () => {
    const studentRepo = new InMemoryStudentRepository();
    const projectRepo = new InMemoryProjectRepository();
    const campusCreator = new Student({
      id: 'c-1',
      name: 'Priya Campus',
      account: new Account({ email: 'priya@sot.pdpu.ac.in', passwordHash: 'h', isEmailVerified: true }),
    });
    const gmailCreator = new Student({
      id: 'c-2',
      name: 'Deep Personal',
      account: new Account({ email: 'deep@gmail.com', passwordHash: 'h', isEmailVerified: true }),
    });
    await studentRepo.save(campusCreator);
    await studentRepo.save(gmailCreator);

    await projectRepo.save(new Project({
      id: 'p-1',
      title: 'Solar Drone',
      description: 'Autonomous campus drone mapping.',
      creatorId: 'c-1',
      requiredSkills: ['Python'],
      positions: [new Position({ specialty: 'ML', headcount: 1 })],
    }));
    await projectRepo.save(new Project({
      id: 'p-2',
      title: 'Notes Hub',
      description: 'Shared lecture notes portal.',
      creatorId: 'c-2',
      requiredSkills: ['React'],
      positions: [new Position({ specialty: 'Frontend', headcount: 1 })],
    }));

    const browse = new BrowseProjects({ projectRepository: projectRepo, studentRepository: studentRepo });
    const browsed = await browse.execute();
    const byId = new Map(browsed.projects.map(p => [p.id, p]));

    expect(byId.get('p-1').creator).toMatchObject({ id: 'c-1', name: 'Priya Campus', isCampusVerified: true });
    expect(byId.get('p-2').creator).toMatchObject({ id: 'c-2', name: 'Deep Personal', isCampusVerified: false });
    expect(byId.get('p-1').creator).not.toHaveProperty('email');

    const getProject = new GetProject({ projectRepository: projectRepo, studentRepository: studentRepo });
    const fetched = await getProject.execute({ projectId: 'p-1' });
    expect(fetched.creator).toMatchObject({ name: 'Priya Campus', isCampusVerified: true });
  });

  it('GetProjectApplications and matching use cases include isCampusVerified on applicants and matches', async () => {
    const studentRepo = new InMemoryStudentRepository();
    const projectRepo = new InMemoryProjectRepository();
    const appRepo = new InMemoryApplicationRepository();

    const creator = new Student({
      id: 'creator-1',
      name: 'Campus Lead',
      account: new Account({ email: 'lead@dau.ac.in', passwordHash: 'h', isEmailVerified: true }),
      profile: new Profile({ skills: ['React'], specialty: 'Frontend', weeklyAvailability: 10 }),
    });
    const campusApplicant = new Student({
      id: 'app-stu-1',
      name: 'Ayush Campus',
      account: new Account({ email: 'ayush@dau.ac.in', passwordHash: 'h', isEmailVerified: true }),
      profile: new Profile({ skills: ['Node.js'], specialty: 'Backend', weeklyAvailability: 10 }),
    });
    const gmailCandidate = new Student({
      id: 'cand-gmail-2',
      name: 'Rohan Gmail',
      account: new Account({ email: 'rohan@gmail.com', passwordHash: 'h', isEmailVerified: true }),
      profile: new Profile({ skills: ['Node.js'], specialty: 'Backend', weeklyAvailability: 10 }),
    });
    await studentRepo.save(creator);
    await studentRepo.save(campusApplicant);
    await studentRepo.save(gmailCandidate);

    await projectRepo.save(new Project({
      id: 'proj-1',
      title: 'Match Engine',
      description: 'Student compatibility service.',
      creatorId: 'creator-1',
      requiredSkills: ['Node.js'],
      positions: [new Position({ specialty: 'Backend', headcount: 2 })],
    }));

    await appRepo.save(new Application({
      id: 'app-1',
      projectId: 'proj-1',
      studentId: 'app-stu-1',
      specialty: 'Backend',
      origin: Origin.APPLIED,
    }));

    const getApps = new GetProjectApplications({
      applicationRepository: appRepo,
      projectRepository: projectRepo,
      studentRepository: studentRepo,
    });
    const apps = await getApps.execute({ projectId: 'proj-1', requesterId: 'creator-1' });
    expect(apps[0].applicant).toMatchObject({ id: 'app-stu-1', name: 'Ayush Campus', isCampusVerified: true });

    const matchProjects = new FindMatchedProjectsForStudent({
      studentRepository: studentRepo,
      projectRepository: projectRepo,
      applicationRepository: appRepo,
    });
    const projMatches = await matchProjects.execute({ studentId: 'cand-gmail-2' });
    expect(projMatches[0].project.creator).toMatchObject({ name: 'Campus Lead', isCampusVerified: true });

    const matchCandidates = new FindMatchedStudentsForProject({
      projectRepository: projectRepo,
      studentRepository: studentRepo,
      applicationRepository: appRepo,
    });
    const candMatches = await matchCandidates.execute({ projectId: 'proj-1', requesterId: 'creator-1' });
    expect(candMatches[0].student).toMatchObject({ id: 'cand-gmail-2', isCampusVerified: false });
    expect(candMatches[0].student).not.toHaveProperty('email');
  });
});
