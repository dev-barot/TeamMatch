import { ProjectNotFoundError, ClassProjectDomainMismatchError } from '../../domain/projects/errors.js';
import { canAccessProjectDomain } from '../../domain/projects/classProjectDomain.js';
import { toStudentSummary } from '../shared/studentSummary.js';

/**
 * Use Case: GetProject
 * Retrieves a single project by its ID.
 */
export class GetProject {
  constructor({ projectRepository, studentRepository = null }) {
    this.projectRepo = projectRepository;
    this.studentRepo = studentRepository;
  }

  async execute({ projectId, viewerEmail = null, viewerAccountType = null }) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new ProjectNotFoundError(projectId);
    }
    if (!canAccessProjectDomain({ project, viewerEmail, viewerAccountType })) {
      throw new ClassProjectDomainMismatchError(project.allowedDomain);
    }
    const creator = this.studentRepo ? await this.studentRepo.findById(project.creatorId) : null;
    return {
      ...project.toJSON(),
      creator: toStudentSummary(creator),
    };
  }
}
