import { ACCOUNT_TYPES } from '../../domain/identity/Account.js';
import { UnauthorizedAdminActionError } from '../../domain/moderation/errors.js';
import { classifyAccountOrigin } from '../../domain/moderation/evidenceConfig.js';

/**
 * Use Case: ListFeedback
 * Admin retrieves submitted feedback enriched with safe origin bucket classification (excludes raw emails).
 */
export class ListFeedback {
  constructor({ feedbackRepository, studentRepository, internalEmails = [] }) {
    this.feedbackRepo = feedbackRepository;
    this.studentRepo = studentRepository;
    this.internalEmails = internalEmails;
  }

  async execute({ requesterAccountType, limit = 200, offset = 0 }) {
    if (requesterAccountType !== ACCOUNT_TYPES.ADMIN) {
      throw new UnauthorizedAdminActionError('Only an Admin can view platform feedback.');
    }

    const safeLimit = Math.max(1, Math.min(Number(limit) || 200, 500));
    const safeOffset = Math.max(0, Number(offset) || 0);
    const items = await this.feedbackRepo.findAll({ limit: safeLimit, offset: safeOffset });

    const enriched = [];
    for (const item of items) {
      const student = this.studentRepo ? await this.studentRepo.findById(item.studentId) : null;
      const isSeed = Boolean(student?.account?.isSeed);
      const isAdmin = student?.account?.accountType === ACCOUNT_TYPES.ADMIN;
      const origin = classifyAccountOrigin(student?.account?.email, {
        extraInternalEmails: this.internalEmails,
      });

      enriched.push({
        ...item.toJSON(),
        studentName: student?.name || 'Student',
        isCampusVerified: Boolean(student?.account?.isCampusVerified),
        isSeed,
        isAdmin,
        emailDomain: origin.domain || null,
        originBucket: origin.bucket,
      });
    }

    return enriched;
  }
}
