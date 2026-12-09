import { createAuthRouter } from '../routes/authRoutes.js';
import { createStudentRouter } from '../routes/studentRoutes.js';
import { createProjectRouter } from '../routes/projectRoutes.js';
import { createApplicationRouter } from '../routes/applicationRoutes.js';
import { createMatchingRouter } from '../routes/matchingRoutes.js';
import { createMessagingRouter } from '../routes/messagingRoutes.js';
import { createNotificationRouter } from '../routes/notificationRoutes.js';
import { createAdminRouter } from '../routes/adminRoutes.js';
import { createModerationRouter } from '../routes/moderationRoutes.js';
import { createFeedbackRouter } from '../routes/feedbackRoutes.js';

import { SignUp } from '../../application/identity/SignUp.js';
import { VerifyEmail } from '../../application/identity/VerifyEmail.js';
import { ResendVerificationCode } from '../../application/identity/ResendVerificationCode.js';
import { LogIn } from '../../application/identity/LogIn.js';
import { RefreshAccessToken } from '../../application/identity/RefreshAccessToken.js';
import { RequestPasswordReset } from '../../application/identity/RequestPasswordReset.js';
import { ResetPassword } from '../../application/identity/ResetPassword.js';
import { UpdateProfile } from '../../application/identity/UpdateProfile.js';
import { GetOwnProfile } from '../../application/identity/GetOwnProfile.js';
import { GetStudentPublicView } from '../../application/identity/GetStudentPublicView.js';

import { CreateProject } from '../../application/projects/CreateProject.js';
import { UpdateProject } from '../../application/projects/UpdateProject.js';
import { CloseProject } from '../../application/projects/CloseProject.js';
import { GetProject } from '../../application/projects/GetProject.js';
import { BrowseProjects } from '../../application/projects/BrowseProjects.js';

import { ApplyToProject } from '../../application/applications/ApplyToProject.js';
import { InviteStudent } from '../../application/applications/InviteStudent.js';
import { DecideApplication } from '../../application/applications/DecideApplication.js';
import { RespondToInvitation } from '../../application/applications/RespondToInvitation.js';
import { WithdrawApplication } from '../../application/applications/WithdrawApplication.js';
import { GetProjectApplications } from '../../application/applications/GetProjectApplications.js';
import { GetStudentApplications } from '../../application/applications/GetStudentApplications.js';

import { FindMatchedProjectsForStudent } from '../../application/matching/FindMatchedProjectsForStudent.js';
import { FindMatchedStudentsForProject } from '../../application/matching/FindMatchedStudentsForProject.js';

import { ListAccounts } from '../../application/moderation/ListAccounts.js';
import { DeactivateAccount } from '../../application/moderation/DeactivateAccount.js';
import { AdminCloseProject } from '../../application/moderation/AdminCloseProject.js';
import { ListReports } from '../../application/moderation/ListReports.js';
import { MarkReportReviewed } from '../../application/moderation/MarkReportReviewed.js';
import { ReportStudent } from '../../application/moderation/ReportStudent.js';
import { ReportConversation } from '../../application/moderation/ReportConversation.js';
import { GetPlatformEvidence } from '../../application/moderation/GetPlatformEvidence.js';
import { SubmitFeedback } from '../../application/feedback/SubmitFeedback.js';
import { GetMyFeedback } from '../../application/feedback/GetMyFeedback.js';
import { ListFeedback } from '../../application/feedback/ListFeedback.js';

import { GetOrCreateConversation } from '../../application/messaging/GetOrCreateConversation.js';
import { SendMessage } from '../../application/messaging/SendMessage.js';
import { ListConversations } from '../../application/messaging/ListConversations.js';
import { ListMessages } from '../../application/messaging/ListMessages.js';
import { ListNotifications } from '../../application/messaging/ListNotifications.js';
import { MarkNotificationRead } from '../../application/messaging/MarkNotificationRead.js';
import { MarkAllNotificationsRead } from '../../application/messaging/MarkAllNotificationsRead.js';

function buildIdentityRoutes(deps, { requireAuth }) {
  const { studentRepository, passwordHasher, tokenSigner, mailer, clock } = deps;
  return [
    ['/auth', createAuthRouter({
      signUpUseCase: new SignUp({ studentRepository, passwordHasher, mailer, clock }),
      verifyEmailUseCase: new VerifyEmail({ studentRepository, clock, tokenSigner }),
      resendVerificationCodeUseCase: new ResendVerificationCode({ studentRepository, mailer, clock }),
      logInUseCase: new LogIn({ studentRepository, passwordHasher, tokenSigner }),
      refreshAccessTokenUseCase: new RefreshAccessToken({ studentRepository, tokenSigner }),
      requestPasswordResetUseCase: new RequestPasswordReset({ studentRepository, mailer, clock }),
      resetPasswordUseCase: new ResetPassword({ studentRepository, passwordHasher, clock }),
    })],
    ['/students', createStudentRouter({
      getOwnProfileUseCase: new GetOwnProfile({ studentRepository }),
      updateProfileUseCase: new UpdateProfile({ studentRepository }),
      getStudentPublicViewUseCase: new GetStudentPublicView({ studentRepository }),
      requireAuth,
    })],
  ];
}

function buildProjectRoutes(deps, { requireAuth, optionalAuth = (_req, _res, next) => next(), requireVerified }) {
  const { studentRepository, projectRepository, applicationRepository, notificationPublisher } = deps;
  return [
    ['/projects', createProjectRouter({
      createProjectUseCase: new CreateProject({ studentRepository, projectRepository }),
      updateProjectUseCase: new UpdateProject({ projectRepository, studentRepository }),
      closeProjectUseCase: new CloseProject({ projectRepository, applicationRepository, notificationPublisher }),
      getProjectUseCase: new GetProject({ projectRepository, studentRepository }),
      browseProjectsUseCase: new BrowseProjects({ projectRepository, studentRepository }),
      projectRepository,
      requireAuth,
      optionalAuth,
      requireVerified,
    })],
  ];
}

function buildApplicationRoutes(deps, { requireAuth, requireVerified }) {
  const { applicationRepository, projectRepository, studentRepository, notificationPublisher } = deps;
  return [
    ['/applications', createApplicationRouter({
      applyToProjectUseCase: new ApplyToProject({ applicationRepository, projectRepository, studentRepository, notificationPublisher }),
      inviteStudentUseCase: new InviteStudent({ applicationRepository, projectRepository, studentRepository, notificationPublisher }),
      decideApplicationUseCase: new DecideApplication({ applicationRepository, projectRepository, notificationPublisher }),
      respondToInvitationUseCase: new RespondToInvitation({ applicationRepository, projectRepository, notificationPublisher }),
      withdrawApplicationUseCase: new WithdrawApplication({ applicationRepository, projectRepository, notificationPublisher }),
      getProjectApplicationsUseCase: new GetProjectApplications({ applicationRepository, projectRepository, studentRepository }),
      getStudentApplicationsUseCase: new GetStudentApplications({ applicationRepository, projectRepository, studentRepository }),
      requireAuth,
      requireVerified,
    })],
  ];
}

function buildMatchingRoutes(deps, { requireAuth }) {
  const { studentRepository, projectRepository, applicationRepository } = deps;
  return [
    ['/matching', createMatchingRouter({
      findMatchedProjectsUseCase: new FindMatchedProjectsForStudent({ studentRepository, projectRepository, applicationRepository }),
      findMatchedStudentsForProject: new FindMatchedStudentsForProject({ projectRepository, studentRepository, applicationRepository }),
      findMatchedStudentsUseCase: new FindMatchedStudentsForProject({ projectRepository, studentRepository, applicationRepository }),
      requireAuth,
    })],
  ];
}

function buildMessagingRoutes(deps, { requireAuth, requireVerified }) {
  const { conversationRepository, messageRepository, notificationRepository, studentRepository, realtimePublisher, notificationPublisher, clock } = deps;
  return [
    ['/conversations', createMessagingRouter({
      getOrCreateConversationUseCase: new GetOrCreateConversation({ conversationRepository, studentRepository }),
      sendMessageUseCase: new SendMessage({ conversationRepository, messageRepository, realtimePublisher, notificationPublisher, clock }),
      listConversationsUseCase: new ListConversations({ conversationRepository, studentRepository }),
      listMessagesUseCase: new ListMessages({ conversationRepository, messageRepository, clock }),
      requireAuth,
      requireVerified,
    })],
    ['/notifications', createNotificationRouter({
      listNotificationsUseCase: new ListNotifications({ notificationRepository }),
      markNotificationReadUseCase: new MarkNotificationRead({ notificationRepository, clock }),
      markAllNotificationsReadUseCase: new MarkAllNotificationsRead({ notificationRepository, clock }),
      requireAuth,
    })],
  ];
}

function buildModerationRoutes(deps, { requireAuth, requireVerified, requireAdmin }) {
  const {
    studentRepository,
    projectRepository,
    applicationRepository,
    conversationRepository,
    reportRepository,
    auditLogRepository,
    feedbackRepository,
    internalTeamEmails = [],
    notificationPublisher,
  } = deps;
  return [
    ['/admin', createAdminRouter({
      listAccountsUseCase: new ListAccounts({ studentRepository }),
      deactivateAccountUseCase: new DeactivateAccount({ studentRepository }),
      adminCloseProjectUseCase: new AdminCloseProject({ projectRepository, applicationRepository, notificationPublisher }),
      listReportsUseCase: new ListReports({ reportRepository }),
      markReportReviewedUseCase: new MarkReportReviewed({ reportRepository }),
      listFeedbackUseCase: feedbackRepository
        ? new ListFeedback({ feedbackRepository, studentRepository, internalEmails: internalTeamEmails })
        : null,
      getPlatformEvidenceUseCase: new GetPlatformEvidence({
        studentRepository,
        projectRepository,
        applicationRepository,
        feedbackRepository,
        internalEmails: internalTeamEmails,
      }),
      studentRepository,
      auditLogRepository,
      requireAuth,
      requireAdmin,
    })],
    ['/moderation', createModerationRouter({
      reportStudentUseCase: new ReportStudent({ studentRepository, reportRepository }),
      reportConversationUseCase: new ReportConversation({ conversationRepository, reportRepository }),
      requireAuth,
      requireVerified,
    })],
    ...(feedbackRepository
      ? [['/feedback', createFeedbackRouter({
          submitFeedbackUseCase: new SubmitFeedback({ feedbackRepository, studentRepository }),
          getMyFeedbackUseCase: new GetMyFeedback({ feedbackRepository }),
          requireAuth,
        })]]
      : []),
  ];
}

/**
 * Composes all domain module routers in mount order from the injected container.
 */
export function buildModuleRoutes(deps, middlewares) {
  return [
    ...buildIdentityRoutes(deps, middlewares),
    ...buildProjectRoutes(deps, middlewares),
    ...buildApplicationRoutes(deps, middlewares),
    ...buildMatchingRoutes(deps, middlewares),
    ...buildMessagingRoutes(deps, middlewares),
    ...buildModerationRoutes(deps, middlewares),
  ];
}
