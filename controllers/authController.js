const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/db');
const { getJwtSecret } = require('../config/jwt');

const signup = async (request, response) => {
  const db = getDB();
  const { username, password } = request.body || {};
  const normalizedUsername = typeof username === 'string' ? username.trim() : '';

  if (!normalizedUsername || typeof password !== 'string' || password.length < 8) {
    return response.status(400).json({ error: 'Enter a username and a password with at least 8 characters' });
  }

  const existingUser = await db.get('SELECT id FROM user WHERE username = ? COLLATE NOCASE', [normalizedUsername]);
  if (existingUser) {
    return response.status(409).json({ error: 'That username is already registered' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await db.run(
    'INSERT INTO user (id, username, password) VALUES (?, ?, ?)',
    [crypto.randomUUID(), normalizedUsername, hashedPassword]
  );
  const jwtToken = jwt.sign({ username: normalizedUsername }, getJwtSecret(), { expiresIn: '30d' });
  return response.status(201).json({ success: true, message: 'User successfully created', jwtToken });
};
const login = async (request, response) => {
  const db = getDB();
  const { username, password } = request.body || {};
  const normalizedUsername = typeof username === 'string' ? username.trim() : '';

  if (!normalizedUsername || typeof password !== 'string' || !password) {
    return response.status(400).json({ error: 'Username and password are required' });
  }

  const user = await db.get(
    'SELECT username, password FROM user WHERE username = ? COLLATE NOCASE',
    [normalizedUsername]
  );
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;
  if (!passwordMatches) {
    return response.status(401).json({ error: 'Username or password is incorrect' });
  }

  const jwtToken = jwt.sign({ username: user.username }, getJwtSecret(), { expiresIn: '30d' });
  return response.status(200).json({ success: true, jwtToken });
};
const getProfile = async (request, response) => {
  const db = getDB();
  try {
    const { username } = request;
    const getUserDetailsQuery = `SELECT id, username FROM user WHERE username = ?;`;
    const userDetails = await db.get(getUserDetailsQuery, [username]);

    if (userDetails === undefined) {
      response.status(404);
      return response.send('User not found');
    }

    response.status(200);
    response.send({ userDetails });
  } catch (error) {
    response.status(500);
    response.send({ error: error.message });
  }
};

module.exports = { signup, login, getProfile };