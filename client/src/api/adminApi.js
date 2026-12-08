import { apiRequest } from './client.js';

/**
 * Admin API client (M6)
 * All endpoints require Admin account type.
 */
export const adminApi = {
  /** List all accounts (paginated) */
  listAccounts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', params.limit);
    if (params.offset) qs.set('offset', params.offset);
    const query = qs.toString();
    return apiRequest(`/admin/accounts${query ? `?${query}` : ''}`);
  },

  /** Deactivate a student account */
  deactivateAccount: (studentId) =>
    apiRequest(`/admin/accounts/${studentId}/deactivate`, { method: 'PATCH', body: {} }),

  /** Reactivate a deactivated student account */
  activateAccount: (studentId) =>
    apiRequest(`/admin/accounts/${studentId}/activate`, { method: 'PATCH', body: {} }),

  /** Verify a student profile (Rule R5) */
  verifyAccount: (studentId) =>
    apiRequest(`/admin/accounts/${studentId}/verify`, { method: 'PATCH', body: {} }),

  /** Force-close a project and reject all pending applications */
  adminCloseProject: (projectId) =>
    apiRequest(`/admin/projects/${projectId}/close`, { method: 'POST', body: {} }),

  /** List all reports (optionally filter by status=pending|reviewed and pagination) */
  listReports: (filters) => {
    const qs = new URLSearchParams();
    if (typeof filters === 'string' && filters) {
      qs.set('status', filters);
    } else if (filters && typeof filters === 'object') {
      if (filters.status) qs.set('status', filters.status);
      if (filters.limit) qs.set('limit', filters.limit);
      if (filters.offset) qs.set('offset', filters.offset);
    }
    const query = qs.toString();
    return apiRequest(`/admin/reports${query ? `?${query}` : ''}`);
  },

  /** Mark a report as reviewed */
  markReportReviewed: (reportId) =>
    apiRequest(`/admin/reports/${reportId}/review`, { method: 'PATCH', body: {} }),

  /** List persisted admin audit log entries */
  listAuditLogs: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', params.limit);
    if (params.offset) qs.set('offset', params.offset);
    const query = qs.toString();
    return apiRequest(`/admin/audit-logs${query ? `?${query}` : ''}`);
  },

  /** List student platform feedback (M9) */
  listFeedback: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', params.limit);
    if (params.offset) qs.set('offset', params.offset);
    const query = qs.toString();
    return apiRequest(`/admin/feedback${query ? `?${query}` : ''}`);
  },

  /** Fetch live outside-user & adoption evidence metrics (M9) */
  getEvidence: () => apiRequest('/admin/evidence'),
};

/**
 * Moderation API — student-facing report filing
 */
export const moderationApi = {
  reportStudent: (targetStudentId, reason) =>
    apiRequest('/moderation/reports/students', {
      method: 'POST',
      body: { targetStudentId, reason },
    }),

  reportConversation: (conversationId, reason) =>
    apiRequest('/moderation/reports/conversations', {
      method: 'POST',
      body: { conversationId, reason },
    }),
};
