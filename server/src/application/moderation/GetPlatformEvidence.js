import { ACCOUNT_TYPES } from '../../domain/identity/Account.js';
import { UnauthorizedAdminActionError } from '../../domain/moderation/errors.js';
import {
  DEFAULT_TEAM_EMAILS,
  PUBLIC_EMAIL_DOMAINS,
  SAME_CAMPUS_DOMAINS,
  classifyAccountOrigin,
} from '../../domain/moderation/evidenceConfig.js';

/**
 * Use Case: GetPlatformEvidence
 * Computes outside-user adoption metrics (M9) for Admin review, excluding Admins,
 * seeded demo accounts, and configured team/internal IDs.
 */
export class GetPlatformEvidence {
  constructor({
    studentRepository,
    projectRepository,
    applicationRepository = null,
    feedbackRepository = null,
    internalEmails = [],
  }) {
    this.studentRepo = studentRepository;
    this.projectRepo = projectRepository;
    this.appRepo = applicationRepository;
    this.feedbackRepo = feedbackRepository;
    this.internalEmails = internalEmails;
  }

  async execute({ requesterAccountType }) {
    if (requesterAccountType !== ACCOUNT_TYPES.ADMIN) {
      throw new UnauthorizedAdminActionError('Only an Admin can inspect outside-user evidence.');
    }

    const students = await this.studentRepo.findAll({ limit: 2000, offset: 0 });
    const searchResult = await this.projectRepo.search({
      status: 'all',
      bypassDomainFilter: true,
      limit: 2000,
    });
    const projects = Array.isArray(searchResult?.projects) ? searchResult.projects : [];
    const feedbackList = this.feedbackRepo
      ? await this.feedbackRepo.findAll({ limit: 1000, offset: 0 })
      : [];

    let seedExcludedCount = 0;
    let adminExcludedCount = 0;
    let teamExcludedCount = 0;

    const realUsers = [];
    const userBucketById = new Map();

    for (const student of students) {
      if (student.account.isSeed) {
        seedExcludedCount++;
        continue;
      }
      if (student.account.accountType === ACCOUNT_TYPES.ADMIN) {
        adminExcludedCount++;
        continue;
      }

      const origin = classifyAccountOrigin(student.account.email, {
        extraInternalEmails: this.internalEmails,
      });

      if (origin.bucket === 'team') {
        teamExcludedCount++;
        continue;
      }

      userBucketById.set(student.id, {
        bucket: origin.bucket,
        domain: origin.domain,
        isEmailVerified: student.account.isEmailVerified,
        isCampusVerified: student.account.isCampusVerified,
      });

      realUsers.push({
        id: student.id,
        name: student.name,
        emailDomain: origin.domain,
        originBucket: origin.bucket,
        isEmailVerified: student.account.isEmailVerified,
        isCampusVerified: student.account.isCampusVerified,
        specialty: student.profile?.specialty || 'Other',
        projectCount: 0,
        applicationCount: 0,
        createdAt: student.account.createdAt.toISOString(),
      });
    }

    if (this.appRepo && realUsers.length > 0) {
      const appLists = await Promise.all(
        realUsers.map((u) => this.appRepo.findByStudentId(u.id).catch(() => [])),
      );
      realUsers.forEach((u, idx) => {
        u.applicationCount = Array.isArray(appLists[idx]) ? appLists[idx].length : 0;
      });
    }

    const realUserById = new Map(realUsers.map((u) => [u.id, u]));
    const realProjects = [];
    let excludedProjectsCount = 0;
    for (const project of projects) {
      const creatorInfo = userBucketById.get(project.creatorId);
      if (!creatorInfo) {
        excludedProjectsCount++;
        continue;
      }
      const creatorUser = realUserById.get(project.creatorId);
      if (creatorUser) {
        creatorUser.projectCount += 1;
      }
      realProjects.push({
        id: project.id,
        creatorId: project.creatorId,
        title: project.title,
        status: project.status,
        category: project.category,
        creatorBucket: creatorInfo.bucket,
        creatorDomain: creatorInfo.domain,
        createdAt: project.createdAt instanceof Date ? project.createdAt.toISOString() : project.createdAt,
      });
    }

    const realFeedback = [];
    for (const fb of feedbackList) {
      const authorInfo = userBucketById.get(fb.studentId);
      if (!authorInfo) continue;
      const author = realUsers.find((u) => u.id === fb.studentId);
      realFeedback.push({
        ...fb.toJSON(),
        studentName: author?.name || 'Student',
        originBucket: authorInfo.bucket,
        emailDomain: authorInfo.domain,
      });
    }

    return {
      generatedAt: new Date().toISOString(),
      exclusions: {
        teamEmails: Array.from(new Set([...DEFAULT_TEAM_EMAILS, ...this.internalEmails])),
        sameCampusDomains: [...SAME_CAMPUS_DOMAINS],
        publicEmailDomains: [...PUBLIC_EMAIL_DOMAINS],
        seedExcludedCount,
        adminExcludedCount,
        teamExcludedCount,
        excludedProjectsCount,
      },
      users: realUsers,
      projects: realProjects,
      feedback: realFeedback,
    };
  }
}
