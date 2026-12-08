import { BcryptPasswordHasher } from '../../infrastructure/crypto/BcryptPasswordHasher.js';
import { JwtTokenSigner } from '../../infrastructure/crypto/JwtTokenSigner.js';
import { SmtpMailer } from '../../infrastructure/mail/SmtpMailer.js';
import { InMemoryStudentRepository } from '../../infrastructure/mongo/InMemoryStudentRepository.js';
import { InMemoryProjectRepository } from '../../infrastructure/mongo/InMemoryProjectRepository.js';
import { InMemoryApplicationRepository } from '../../infrastructure/mongo/InMemoryApplicationRepository.js';
import { InMemoryConversationRepository } from '../../infrastructure/mongo/InMemoryConversationRepository.js';
import { InMemoryMessageRepository } from '../../infrastructure/mongo/InMemoryMessageRepository.js';
import { InMemoryNotificationRepository } from '../../infrastructure/mongo/InMemoryNotificationRepository.js';
import { InMemoryReportRepository } from '../../infrastructure/mongo/InMemoryReportRepository.js';
import { InMemoryAuditLogRepository } from '../../infrastructure/mongo/InMemoryAuditLogRepository.js';
import { InMemoryFeedbackRepository } from '../../infrastructure/mongo/InMemoryFeedbackRepository.js';
import { RealtimeNotificationPublisher } from '../../infrastructure/notifications/RealtimeNotificationPublisher.js';
import { Clock } from '../../ports/Clock.js';

/**
 * Builds the infrastructure dependency container for createApp,
 * allowing any port or repository to be swapped via customDeps in tests.
 */
export function createContainer(customDeps = {}) {
  const notificationRepository = customDeps.notificationRepository || new InMemoryNotificationRepository();
  const realtimePublisher = customDeps.realtimePublisher || null;

  return {
    studentRepository: customDeps.studentRepository || new InMemoryStudentRepository(),
    projectRepository: customDeps.projectRepository || new InMemoryProjectRepository(),
    applicationRepository: customDeps.applicationRepository || new InMemoryApplicationRepository(),
    conversationRepository: customDeps.conversationRepository || new InMemoryConversationRepository(),
    messageRepository: customDeps.messageRepository || new InMemoryMessageRepository(),
    notificationRepository,
    reportRepository: customDeps.reportRepository || new InMemoryReportRepository(),
    auditLogRepository: customDeps.auditLogRepository || new InMemoryAuditLogRepository(),
    feedbackRepository: customDeps.feedbackRepository || new InMemoryFeedbackRepository(),
    internalTeamEmails: customDeps.internalTeamEmails ||
      (process.env.INTERNAL_TEAM_EMAILS
        ? process.env.INTERNAL_TEAM_EMAILS.split(',').map((s) => s.trim()).filter(Boolean)
        : []),
    realtimePublisher,
    notificationPublisher: customDeps.notificationPublisher || new RealtimeNotificationPublisher({
      notificationRepository,
      realtimePublisher,
    }),
    passwordHasher: customDeps.passwordHasher || new BcryptPasswordHasher(),
    tokenSigner: customDeps.tokenSigner || new JwtTokenSigner({
      accessSecret: process.env.JWT_ACCESS_SECRET || 'access_secret_test',
      refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh_secret_test',
    }),
    mailer: customDeps.mailer || new SmtpMailer(),
    clock: customDeps.clock || new Clock(),
  };
}
