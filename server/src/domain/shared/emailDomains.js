export const PUBLIC_EMAIL_DOMAINS = Object.freeze([
  'gmail.com',
  'outlook.com',
  'hotmail.com',
  'yahoo.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

export function extractEmailDomain(email) {
  if (typeof email !== 'string') return '';
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === normalized.length - 1) return '';
  return normalized.slice(atIndex + 1);
}

export function isPublicEmailDomain(domain) {
  return Boolean(domain && PUBLIC_EMAIL_DOMAINS.includes(String(domain).trim().toLowerCase()));
}
