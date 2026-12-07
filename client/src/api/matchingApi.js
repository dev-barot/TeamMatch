import { apiRequest } from './client.js';

export const matchingApi = {
  /**
   * Retrieves AI-ranked project recommendations for the current student (Rule R4).
   * @param {number} [limit=10]
   */
  async getMatchedProjects(limit = 10) {
    return apiRequest(`/matching/projects?limit=${limit}`);
  },

  /**
   * Retrieves AI-ranked student candidate recommendations for a project.
   * Creator only access (Rule R2).
   * @param {string} projectId
   * @param {number} [limit=20]
   */
  async getMatchedCandidates(projectId, limit = 20) {
    return apiRequest(`/matching/candidates/${projectId}?limit=${limit}`);
  },
};
