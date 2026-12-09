import { ProjectStatus } from '../../domain/projects/ProjectStatus.js';
import { extractEmailDomain } from '../../domain/shared/emailDomains.js';
import { indexStudentSummaries } from '../shared/studentSummary.js';

/**
 * Use Case: BrowseProjects
 * Filters by skill, category, commitment, and specialty.
 * Pagination: default limit 20, max 50.
 * Default excludes Filled and Closed projects.
 * Sorting: newest | most-matched (most-matched stubbed until M4).
 */
export class BrowseProjects {
  constructor({ projectRepository, studentRepository = null }) {
    this.projectRepo = projectRepository;
    this.studentRepo = studentRepository;
  }

  async execute({
    query = '',
    skills = [],
    specialty = null,
    category = null,
    commitment = null,
    status = null,
    sort = 'newest',
    limit = 20,
    cursor = null,
    viewerEmail = null,
    viewerAccountType = null,
  } = {}) {
    // Clamp limit: default 20, max 50
    let parsedLimit = Number.parseInt(limit, 10);
    if (Number.isNaN(parsedLimit) || parsedLimit < 1) {
      parsedLimit = 20;
    }
    const clampedLimit = Math.min(parsedLimit, 50);

    // Default status: open only (excludes filled/closed)
    const effectiveStatus = status || ProjectStatus.OPEN;

    const normalizedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string' && skills.trim()
        ? skills.split(',').map(s => s.trim())
        : [];

    const viewerDomain = extractEmailDomain(viewerEmail) || null;
    const bypassDomainFilter = viewerAccountType === 'admin';

    const searchResult = await this.projectRepo.search({
      query: typeof query === 'string' ? query.trim() : '',
      skills: normalizedSkills,
      specialty,
      category,
      commitment,
      status: effectiveStatus,
      sort,
      viewerDomain,
      bypassDomainFilter,
      limit: clampedLimit,
      cursor,
    });

    const creatorSummaries = await indexStudentSummaries(
      this.studentRepo,
      searchResult.projects.map(p => p.creatorId),
    );

    return {
      projects: searchResult.projects.map(p => ({
        ...p.toJSON(),
        creator: creatorSummaries.get(p.creatorId) || null,
      })),
      nextCursor: searchResult.nextCursor || null,
      total: searchResult.total,
      limit: clampedLimit,
    };
  }
}
