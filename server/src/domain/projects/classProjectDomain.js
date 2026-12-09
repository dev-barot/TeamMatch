import { extractEmailDomain, isPublicEmailDomain } from '../shared/emailDomains.js';

export const CLASS_PROJECT_CATEGORY = 'Class Project';

/**
 * Resolves the campus domain restriction for a Project.
 * Only 'Class Project' created by a non-public campus domain is restricted to that domain.
 * Public email domains (e.g. gmail.com) yield null (open to all).
 */
export function resolveAllowedDomain({ category, creatorEmail }) {
  if (category !== CLASS_PROJECT_CATEGORY) return null;
  const domain = extractEmailDomain(creatorEmail);
  if (!domain || isPublicEmailDomain(domain)) return null;
  return domain;
}

/**
 * Single source of truth for Class Project domain access across browse, matching, apply, and invite.
 */
export function canAccessProjectDomain({ project, viewerEmail = null, viewerAccountType = null } = {}) {
  if (viewerAccountType === 'admin') return true;
  const allowedDomain = project?.allowedDomain ? String(project.allowedDomain).trim().toLowerCase() : null;
  if (!allowedDomain) return true;
  const viewerDomain = extractEmailDomain(viewerEmail);
  return Boolean(viewerDomain && viewerDomain === allowedDomain);
}
