import { indexStudentSummaries } from '../shared/studentSummary.js';

export class GetProjectApplications {
  constructor({ applicationRepository, projectRepository, studentRepository = null }) {
    this.appRepo = applicationRepository;
    this.projectRepo = projectRepository;
    this.studentRepo = studentRepository;
  }

  async execute({ projectId, requesterId, filters = {} }) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new Error('Project not found.');
    }

    // Rule R2: Only Creator can view incoming applications
    project.assertCreator(requesterId);

    const apps = await this.appRepo.findByProjectId(projectId, filters);
    if (!this.studentRepo) {
      return apps.map(app => app.toJSON());
    }

    const applicantSummaries = await indexStudentSummaries(
      this.studentRepo,
      apps.map(app => app.studentId),
    );
    return apps.map(app => ({
      ...app.toJSON(),
      applicant: applicantSummaries.get(app.studentId) || null,
    }));
  }
}
