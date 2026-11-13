const crypto = require('crypto');

const requireAdminKey = (request, response, next) => {
  const expectedKey = process.env.ADMIN_API_KEY;
  if (!expectedKey) {
    return response.status(503).json({ error: 'Admin API is not configured' });
  }

  const suppliedKey = request.get('x-admin-api-key') || '';
  const expected = Buffer.from(expectedKey);
  const supplied = Buffer.from(suppliedKey);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return response.status(403).json({ error: 'Admin access denied' });
  }
  return next();
};

module.exports = requireAdminKey;