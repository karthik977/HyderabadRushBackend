const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/jwt');

const authenticateToken = (request, response, next) => {
  const authorization = request.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    return response.status(401).json({ error: 'Authentication required' });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return response.status(503).json({ error: 'Authentication is not configured' });
  }

  jwt.verify(match[1], secret, (error, payload) => {
    if (error || !payload || typeof payload.username !== 'string') {
      return response.status(401).json({ error: 'Invalid or expired token' });
    }
    request.username = payload.username;
    return next();
  });
};

module.exports = authenticateToken;