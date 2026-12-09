function extractUserFromHeader(authHeader, tokenSigner) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  const decoded = tokenSigner.verifyAccessToken(token);
  return {
    id: decoded.sub,
    email: decoded.email,
    accountType: decoded.accountType,
    isEmailVerified: decoded.isEmailVerified,
  };
}

export function createRequireAuth(tokenSigner) {
  return function requireAuth(req, res, next) {
    if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header.' });
    }

    try {
      req.user = extractUserFromHeader(req.headers.authorization, tokenSigner);
      next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired access token.' });
    }
  };
}

/**
 * Populates req.user when a valid Bearer token is present, leaving req.user = null otherwise.
 */
export function createOptionalAuth(tokenSigner) {
  return function optionalAuth(req, _res, next) {
    try {
      req.user = extractUserFromHeader(req.headers.authorization, tokenSigner);
    } catch {
      req.user = null;
    }
    next();
  };
}
