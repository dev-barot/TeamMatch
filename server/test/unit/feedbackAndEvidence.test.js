import { jest } from '@jest/globals';
import { Feedback, InvalidFeedbackError } from '../../src/domain/feedback/Feedback.js';
import { SubmitFeedback } from '../../src/application/feedback/SubmitFeedback.js';
import { GetMyFeedback } from '../../src/application/feedback/GetMyFeedback.js';
import { ListFeedback } from '../../src/application/feedback/ListFeedback.js';
import { GetPlatformEvidence } from '../../src/application/moderation/GetPlatformEvidence.js';
import { InMemoryFeedbackRepository } from '../../src/infrastructure/mongo/InMemoryFeedbackRepository.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';
import { InMemoryProjectRepository } from '../../src/infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryApplicationRepository } from '../../src/infrastructure/mongo/InMemoryApplicationRepository.js';
import { Student } from '../../src/domain/identity/Student.js';
import { Account, ACCOUNT_TYPES } from '../../src/domain/identity/Account.js';
import { Profile } from '../../src/domain/identity/Profile.js';
import { Project } from '../../src/domain/projects/Project.js';
import { Position } from '../../src/domain/projects/Position.js';
import { Application } from '../../src/domain/applications/Application.js';
import { UnauthorizedAdminActionError } from '../../src/domain/moderation/errors.js';

function makeStudent(id, email, { isSeed = false, isEmailVerified = true, accountType = ACCOUNT_TYPES.STUDENT } = {}) {
  return new Student({
    id,
    name: `Student ${id}`,
    account: new Account({
      email,
      passwordHash: 'hash',
      accountType,
      isEmailVerified,
      isSeed,
    }),
    profile: new Profile({ specialty: 'Backend', skills: ['React'] }),
  });
}

describe('Feedback & Platform Evidence (M9 Support)', () => {
  describe('Feedback entity boundaries', () => {
    it.each([
      { rating: 0, comment: 'Great platform', valid: false },
      { rating: 1, comment: 'Great', valid: true },
      { rating: 5, comment: 'a'.repeat(500), valid: true },
      { rating: 6, comment: 'Great platform', valid: false },
      { rating: 4, comment: 'tiny', valid: false },
      { rating: 4, comment: 'a'.repeat(501), valid: false },
    ])('validates rating=$rating and comment length=${comment.length}', ({ rating, comment, valid }) => {
      if (valid) {
        const fb = new Feedback({ id: 'fb-1', studentId: 's-1', rating, category: 'General', comment });
        expect(fb.rating).toBe(rating);
      } else {
        expect(() => new Feedback({ id: 'fb-1', studentId: 's-1', rating, category: 'General', comment }))
          .toThrow(InvalidFeedbackError);
      }
    });
  });

  describe('SubmitFeedback & GetMyFeedback use cases', () => {
    it('persists one feedback record per student and updates it on resubmission', async () => {
      const feedbackRepo = new InMemoryFeedbackRepository();
      const studentRepo = new InMemoryStudentRepository();
      await studentRepo.save(makeStudent('s-1', 'outsider@stanford.edu'));

      const submit = new SubmitFeedback({
        feedbackRepository: feedbackRepo,
        studentRepository: studentRepo,
        idGenerator: () => 'fb-fixed-1',
      });
      const getMine = new GetMyFeedback({ feedbackRepository: feedbackRepo });

      const first = await submit.execute({
        studentId: 's-1',
        rating: 4,
        category: 'Matching Quality',
        comment: 'Clear score explanations helped me pick projects.',
      });
      expect(first.id).toBe('fb-fixed-1');
      expect(first.rating).toBe(4);

      await submit.execute({
        studentId: 's-1',
        rating: 5,
        category: 'UI/UX',
        comment: 'Updated after testing team invitations.',
      });

      const mine = await getMine.execute({ studentId: 's-1' });
      expect(mine.rating).toBe(5);
      expect(mine.category).toBe('UI/UX');
      expect((await feedbackRepo.findAll()).length).toBe(1);
    });
  });

  describe('GetPlatformEvidence & ListFeedback (R2)', () => {
    it('R2: rejects non-admin requests with UnauthorizedAdminActionError', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const projectRepo = new InMemoryProjectRepository();
      const feedbackRepo = new InMemoryFeedbackRepository();

      const getEvidence = new GetPlatformEvidence({
        studentRepository: studentRepo,
        projectRepository: projectRepo,
        feedbackRepository: feedbackRepo,
      });
      const listFeedback = new ListFeedback({
        feedbackRepository: feedbackRepo,
        studentRepository: studentRepo,
      });

      await expect(getEvidence.execute({ requesterAccountType: ACCOUNT_TYPES.STUDENT }))
        .rejects.toThrow(UnauthorizedAdminActionError);
      await expect(listFeedback.execute({ requesterAccountType: ACCOUNT_TYPES.STUDENT }))
        .rejects.toThrow(UnauthorizedAdminActionError);
    });

    it('excludes admins, seeded accounts, and team IDs while classifying campus, public, and external users', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const projectRepo = new InMemoryProjectRepository();
      const appRepo = new InMemoryApplicationRepository();
      const feedbackRepo = new InMemoryFeedbackRepository();

      await studentRepo.save(makeStudent('adm-1', 'admin@teammatch.edu', { accountType: ACCOUNT_TYPES.ADMIN }));
      await studentRepo.save(makeStudent('seed-1', 'seed_user@stanford.edu', { isSeed: true }));
      await studentRepo.save(makeStudent('team-1', '202512069@dau.ac.in'));
      await studentRepo.save(makeStudent('team-2', '202512076@dau.ac.in'));

      await studentRepo.save(makeStudent('dau-peer', '202599999@dau.ac.in'));
      await studentRepo.save(makeStudent('pub-user', 'outside.student@gmail.com'));
      await studentRepo.save(makeStudent('ext-user', 'maya@iitb.ac.in'));

      await projectRepo.save(new Project({
        id: 'p-team',
        title: 'Internal Team Project',
        description: 'Should be excluded from outside evidence metrics.',
        creatorId: 'team-1',
        requiredSkills: ['React'],
        positions: [new Position({ specialty: 'Frontend', headcount: 1 })],
      }));
      await projectRepo.save(new Project({
        id: 'p-ext',
        title: 'External Campus Project',
        description: 'Created by an outside university student.',
        creatorId: 'ext-user',
        requiredSkills: ['Python'],
        positions: [new Position({ specialty: 'Backend', headcount: 1 })],
      }));

      await appRepo.save(new Application({
        id: 'a-pub',
        projectId: 'p-ext',
        studentId: 'pub-user',
        specialty: 'Backend',
      }));

      const submit = new SubmitFeedback({
        feedbackRepository: feedbackRepo,
        studentRepository: studentRepo,
        idGenerator: jest.fn().mockReturnValueOnce('fb-team').mockReturnValueOnce('fb-ext'),
      });
      await submit.execute({
        studentId: 'team-1',
        rating: 5,
        category: 'General',
        comment: 'Team member note should be excluded.',
      });
      await submit.execute({
        studentId: 'ext-user',
        rating: 5,
        category: 'Matching Quality',
        comment: 'Helpful explainable reasons for team fit.',
      });

      const getEvidence = new GetPlatformEvidence({
        studentRepository: studentRepo,
        projectRepository: projectRepo,
        applicationRepository: appRepo,
        feedbackRepository: feedbackRepo,
      });

      const report = await getEvidence.execute({ requesterAccountType: ACCOUNT_TYPES.ADMIN });

      expect(report.exclusions.adminExcludedCount).toBe(1);
      expect(report.exclusions.seedExcludedCount).toBe(1);
      expect(report.exclusions.teamExcludedCount).toBe(2);
      expect(report.exclusions.excludedProjectsCount).toBe(1);

      expect(report.users).toHaveLength(3);
      expect(report.users.find((u) => u.id === 'dau-peer').originBucket).toBe('same_campus');
      expect(report.users.find((u) => u.id === 'pub-user').originBucket).toBe('public_email');
      expect(report.users.find((u) => u.id === 'pub-user').applicationCount).toBe(1);
      expect(report.users.find((u) => u.id === 'pub-user').projectCount).toBe(0);
      expect(report.users.find((u) => u.id === 'ext-user').originBucket).toBe('external_institutional');
      expect(report.users.find((u) => u.id === 'ext-user').projectCount).toBe(1);

      expect(report.projects).toHaveLength(1);
      expect(report.projects[0].creatorBucket).toBe('external_institutional');

      expect(report.feedback).toHaveLength(1);
      expect(report.feedback[0].comment).toBe('Helpful explainable reasons for team fit.');
    });
  });
});
