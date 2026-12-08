import { indexStudentSummaries } from '../shared/studentSummary.js';

export class GetStudentApplications {
  constructor({ applicationRepository, projectRepository = null, studentRepository = null }) {
    this.appRepo = applicationRepository;
    this.projectRepo = projectRepository;
    this.studentRepo = studentRepository;
  }

  async execute({ studentId }) {
    const apps = await this.appRepo.findByStudentId(studentId);
    if (!this.projectRepo) {
      return apps.map(app => app.toJSON());
    }

    const projects = await Promise.all(
      apps.map(app => this.projectRepo.findById(app.projectId)),
    );
    const creatorSummaries = await indexStudentSummaries(
      this.studentRepo,
      projects.filter(Boolean).map(p => p.creatorId),
    );

    return apps.map((app, index) => {
      const project = projects[index];
      return {
        ...app.toJSON(),
        project: project
          ? {
              ...project.toJSON(),
              creator: creatorSummaries.get(project.creatorId) || null,
            }
          : null,
      };
    });
  }
}
