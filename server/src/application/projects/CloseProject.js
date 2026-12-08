import { ProjectNotFoundError } from '../../domain/projects/errors.js';
import { ApplicationStatus } from '../../domain/applications/ApplicationStatus.js';

/**
 * Use Case: CloseProject
 * Enforces Rule R2: Only the Project's Creator can close it.
 * Enforces Rule R3: Closing a Project rejects all Pending Applications with reason 'project_closed'.
 */
export class CloseProject {
  constructor({ projectRepository, applicationRepository = null, notificationPublisher = null }) {
    this.projectRepo = projectRepository;
    this.appRepo = applicationRepository;
    this.notifier = notificationPublisher;
  }

  async execute({ projectId, closerId }) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new ProjectNotFoundError(projectId);
    }

    // Enforces Rule R2 & R3 inside the domain aggregate
    project.close(closerId);
    await this.projectRepo.save(project);

    if (this.appRepo) {
      const allApps = await this.appRepo.findByProjectId(projectId, {});
      const pendingApps = allApps.filter((app) => app.status === ApplicationStatus.PENDING);

      for (const app of pendingApps) {
        app.reject('project_closed');
        await this.appRepo.save(app);

        if (this.notifier) {
          await this.notifier.publish({
            recipientId: app.studentId,
            type: 'APPLICATION_REJECTED',
            title: 'Project Closed',
            body: `"${project.title}" was closed by the creator.`,
            projectId: project.id,
            studentId: app.studentId,
            applicationId: app.id,
            reason: 'project_closed',
          });
        }
      }
    }

    return project.toJSON();
  }
}
