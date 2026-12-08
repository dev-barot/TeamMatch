export class GetStudentApplications {
  constructor({ applicationRepository, projectRepository = null }) {
    this.appRepo = applicationRepository;
    this.projectRepo = projectRepository;
  }

  async execute({ studentId }) {
    const apps = await this.appRepo.findByStudentId(studentId);
    if (!this.projectRepo) {
      return apps.map(app => app.toJSON());
    }

    return Promise.all(
      apps.map(async (app) => {
        const project = await this.projectRepo.findById(app.projectId);
        return {
          ...app.toJSON(),
          project: project ? project.toJSON() : null,
        };
      })
    );
  }
}
