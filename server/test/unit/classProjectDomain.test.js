import {
  resolveAllowedDomain,
  canAccessProjectDomain,
} from '../../src/domain/projects/classProjectDomain.js';
import { ClassProjectDomainMismatchError } from '../../src/domain/projects/errors.js';
import { CreateProject } from '../../src/application/projects/CreateProject.js';
import { UpdateProject } from '../../src/application/projects/UpdateProject.js';
import { BrowseProjects } from '../../src/application/projects/BrowseProjects.js';
import { GetProject } from '../../src/application/projects/GetProject.js';
import { InMemoryProjectRepository } from '../../src/infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryStudentRepository } from '../../src/infrastructure/mongo/InMemoryStudentRepository.js';
import { Student } from '../../src/domain/identity/Student.js';
import { Account, ACCOUNT_TYPES } from '../../src/domain/identity/Account.js';
import { Profile } from '../../src/domain/identity/Profile.js';

function makeStudent(id, email, accountType = ACCOUNT_TYPES.STUDENT) {
  return new Student({
    id,
    name: `Student ${id}`,
    account: new Account({
      email,
      passwordHash: 'hash',
      accountType,
      isEmailVerified: true,
    }),
    profile: new Profile({ specialty: 'Backend', skills: ['React'] }),
  });
}

describe('Class Project Campus Domain Policy', () => {
  describe('resolveAllowedDomain specification table', () => {
    it.each([
      { category: 'Class Project', creatorEmail: '202512069@dau.ac.in', expected: 'dau.ac.in' },
      { category: 'Class Project', creatorEmail: 'alice@nfsu.ac.in', expected: 'nfsu.ac.in' },
      { category: 'Class Project', creatorEmail: 'public.user@gmail.com', expected: null },
      { category: 'Class Project', creatorEmail: 'bob@outlook.com', expected: null },
      { category: 'Open Source', creatorEmail: '202512069@dau.ac.in', expected: null },
      { category: 'Hackathon', creatorEmail: '202512069@dau.ac.in', expected: null },
      { category: 'Startup', creatorEmail: '202512069@dau.ac.in', expected: null },
      { category: 'Research', creatorEmail: '202512069@dau.ac.in', expected: null },
    ])('returns $expected for category="$category" and email="$creatorEmail"', ({ category, creatorEmail, expected }) => {
      expect(resolveAllowedDomain({ category, creatorEmail })).toBe(expected);
    });
  });

  describe('canAccessProjectDomain specification table', () => {
    it.each([
      { allowedDomain: 'dau.ac.in', viewerEmail: 'peer@dau.ac.in', accountType: 'student', expected: true },
      { allowedDomain: 'dau.ac.in', viewerEmail: 'other@nfsu.ac.in', accountType: 'student', expected: false },
      { allowedDomain: 'dau.ac.in', viewerEmail: 'stranger@gmail.com', accountType: 'student', expected: false },
      { allowedDomain: 'dau.ac.in', viewerEmail: null, accountType: null, expected: false },
      { allowedDomain: 'dau.ac.in', viewerEmail: 'admin@teammatch.edu', accountType: 'admin', expected: true },
      { allowedDomain: null, viewerEmail: 'other@nfsu.ac.in', accountType: 'student', expected: true },
      { allowedDomain: null, viewerEmail: null, accountType: null, expected: true },
    ])('access=$expected for allowedDomain=$allowedDomain, viewer=$viewerEmail, type=$accountType', ({ allowedDomain, viewerEmail, accountType, expected }) => {
      expect(
        canAccessProjectDomain({
          project: { allowedDomain },
          viewerEmail,
          viewerAccountType: accountType,
        }),
      ).toBe(expected);
    });
  });

  describe('CreateProject, UpdateProject, BrowseProjects & GetProject isolation', () => {
    it('scopes Class Projects from campus emails while keeping @gmail.com Class Projects and non-Class Projects open to all', async () => {
      const studentRepo = new InMemoryStudentRepository();
      const projectRepo = new InMemoryProjectRepository();

      await studentRepo.save(makeStudent('dau-1', '202512069@dau.ac.in'));
      await studentRepo.save(makeStudent('nfsu-1', 'peer@nfsu.ac.in'));
      await studentRepo.save(makeStudent('gmail-1', 'open.student@gmail.com'));
      await studentRepo.save(makeStudent('adm-1', 'admin@teammatch.edu', ACCOUNT_TYPES.ADMIN));

      const create = new CreateProject({ studentRepository: studentRepo, projectRepository: projectRepo });
      const update = new UpdateProject({ projectRepository: projectRepo, studentRepository: studentRepo });
      const browse = new BrowseProjects({ projectRepository: projectRepo, studentRepository: studentRepo });
      const getProject = new GetProject({ projectRepository: projectRepo, studentRepository: studentRepo });

      const dauClassProj = await create.execute({
        creatorId: 'dau-1',
        title: 'DAU Only Class Project',
        description: 'Only visible to DAU campus classmates.',
        category: 'Class Project',
        requiredSkills: ['React'],
        positions: [{ specialty: 'Frontend', headcount: 1 }],
      });
      const gmailClassProj = await create.execute({
        creatorId: 'gmail-1',
        title: 'Gmail Open Class Project',
        description: 'Posted by gmail student and open to all.',
        category: 'Class Project',
        requiredSkills: ['Python'],
        positions: [{ specialty: 'Backend', headcount: 1 }],
      });
      const dauOpenSource = await create.execute({
        creatorId: 'dau-1',
        title: 'Cross Campus Open Source',
        description: 'Open across all universities.',
        category: 'Open Source',
        requiredSkills: ['Node.js'],
        positions: [{ specialty: 'Backend', headcount: 1 }],
      });

      expect(dauClassProj.allowedDomain).toBe('dau.ac.in');
      expect(gmailClassProj.allowedDomain).toBeNull();
      expect(dauOpenSource.allowedDomain).toBeNull();

      // NFSU student sees Gmail Class Project + Open Source, NOT DAU Class Project
      const nfsuFeed = await browse.execute({ viewerEmail: 'peer@nfsu.ac.in' });
      expect(nfsuFeed.projects.map((p) => p.id).sort()).toEqual([dauOpenSource.id, gmailClassProj.id].sort());

      // DAU student sees all 3
      const dauFeed = await browse.execute({ viewerEmail: 'classmate@dau.ac.in' });
      expect(dauFeed.projects).toHaveLength(3);

      // Admin sees all 3 regardless of domain
      const adminFeed = await browse.execute({
        viewerEmail: 'admin@teammatch.edu',
        viewerAccountType: ACCOUNT_TYPES.ADMIN,
      });
      expect(adminFeed.projects).toHaveLength(3);

      // Unauthenticated caller does NOT see domain-restricted DAU Class Project
      const guestFeed = await browse.execute({});
      expect(guestFeed.projects.map((p) => p.id).sort()).toEqual([dauOpenSource.id, gmailClassProj.id].sort());

      // Direct GET /projects/:id rejects cross-domain viewer
      await expect(
        getProject.execute({ projectId: dauClassProj.id, viewerEmail: 'peer@nfsu.ac.in' }),
      ).rejects.toThrow(ClassProjectDomainMismatchError);

      // Switching category Open Source -> Class Project enforces domain dynamically
      const updated = await update.execute({
        projectId: dauOpenSource.id,
        updaterId: 'dau-1',
        projectData: { category: 'Class Project' },
      });
      expect(updated.allowedDomain).toBe('dau.ac.in');
    });
  });
});
