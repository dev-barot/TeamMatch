import { ProjectNotFoundError } from '../../domain/projects/errors.js';
import { resolveAllowedDomain } from '../../domain/projects/classProjectDomain.js';

/**
 * Use Case: UpdateProject
 * Enforces Rule R2: Only the Project's Creator can edit it.
 */
export class UpdateProject {
  constructor({ projectRepository, studentRepository = null }) {
    this.projectRepo = projectRepository;
    this.studentRepo = studentRepository;
  }

  async execute({ projectId, updaterId, projectData }) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new ProjectNotFoundError(projectId);
    }

    const nextPayload = { ...projectData };
    if (projectData?.category !== undefined && this.studentRepo) {
      const creator = await this.studentRepo.findById(project.creatorId);
      if (creator) {
        nextPayload.allowedDomain = resolveAllowedDomain({
          category: projectData.category,
          creatorEmail: creator.account.email,
        });
      }
    }

    // Enforces Rule R2 inside the domain aggregate
    project.update(nextPayload, updaterId);
    await this.projectRepo.save(project);

    return project.toJSON();
  }
}
