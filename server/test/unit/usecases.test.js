import { InMemoryApplicationRepository } from '../../src/infrastructure/mongo/InMemoryApplicationRepository.js';
import { InMemoryProjectRepository } from '../../src/infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';
import { ConsoleMailer } from '../../src/infrastructure/mail/ConsoleMailer.js';
import { GetStudentApplications } from '../../src/application/applications/GetStudentApplications.js';
import { DecideApplication } from '../../src/application/applications/DecideApplication.js';
import { BrowseProjects } from '../../src/application/projects/BrowseProjects.js';
import { SignUp } from '../../src/application/identity/SignUp.js';
import { Application } from '../../src/domain/applications/Application.js';
import { Origin } from '../../src/domain/applications/Origin.js';
import { Project } from '../../src/domain/projects/Project.js';
import { Position } from '../../src/domain/projects/Position.js';
import { ProjectStatus } from '../../src/domain/projects/ProjectStatus.js';
import { UnauthorizedApplicationActionError } from '../../src/domain/applications/errors.js';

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
  });
});
