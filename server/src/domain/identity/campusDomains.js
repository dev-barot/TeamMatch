const DEFAULT_CAMPUS_SUFFIXES = ['.edu', '.edu.in', '.ac.in', '.in'];

function parseExtraDomains(envValue) {
  if (!envValue || typeof envValue !== 'string') return [];
  return envValue
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
}

/**
 * Determines whether an email belongs to a recognized institutional campus domain.
 * Matches institutional suffixes (.edu, .edu.in, .ac.in, .in) or explicit domains in
 * CAMPUS_ALLOWED_DOMAINS without blocking non-campus PIN onboarding.
 */
export function isCampusEmail(email, extraDomains = parseExtraDomains(process.env.CAMPUS_ALLOWED_DOMAINS)) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return false;

  const domain = trimmed.slice(atIndex + 1);
  if (extraDomains.includes(domain)) return true;

  return DEFAULT_CAMPUS_SUFFIXES.some((suffix) => domain.endsWith(suffix));
}
