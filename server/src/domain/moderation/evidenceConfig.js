export const DEFAULT_TEAM_EMAILS = Object.freeze([
  '202512069@dau.ac.in',
  '202512076@dau.ac.in',
  '202512007@dau.ac.in',
  '202512084@dau.ac.in',
]);

export const SAME_CAMPUS_DOMAINS = Object.freeze(['dau.ac.in']);

export const PUBLIC_EMAIL_DOMAINS = Object.freeze([
  'gmail.com',
  'outlook.com',
  'hotmail.com',
  'yahoo.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

/**
 * Classifies an account email into team, same-campus peer, public domain, or external institutional.
 */
export function classifyAccountOrigin(email, { extraInternalEmails = [] } = {}) {
  const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const atIndex = normalized.lastIndexOf('@');
  const domain = atIndex >= 0 ? normalized.slice(atIndex + 1) : '';

  const internalSet = new Set([
    ...DEFAULT_TEAM_EMAILS,
    ...extraInternalEmails.map((e) => String(e || '').trim().toLowerCase()).filter(Boolean),
  ]);

  if (internalSet.has(normalized)) {
    return { domain, bucket: 'team' };
  }
  if (SAME_CAMPUS_DOMAINS.includes(domain)) {
    return { domain, bucket: 'same_campus' };
  }
  if (PUBLIC_EMAIL_DOMAINS.includes(domain)) {
    return { domain, bucket: 'public_email' };
  }
  return { domain, bucket: 'external_institutional' };
}
