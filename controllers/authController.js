const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/db');

const signup = async (request, response) => {
  const db = getDB();
  const { username, password } = request.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  const getSignedUser = `SELECT * FROM user WHERE username = ?;`;
  const getSignedUserr = await db.get(getSignedUser, [username]);

  if (getSignedUserr !== undefined) {
    response.send('user already exists');
  } else {
    const insertUser = `INSERT INTO user (username, password) VALUES (?, ?);`;
    await db.run(insertUser, [username, hashedPassword]);
    response.send({ success: 'user successfully created' });
  }
};

const login = async (request, response) => {
  const db = getDB();
  const { username, password } = request.body;

  const getUser = `SELECT * FROM user WHERE username = ?;`;
  const getUserr = await db.get(getUser, [username]);

  if (getUserr === undefined) {
    response.status(401);
    response.send('Invalid User');
  } else {
    const isUser = await bcrypt.compare(password, getUserr.password);
    if (isUser === false) {
      response.status(401);
      response.send('Invalid Password');
    } else {
      const payload = { username: username };
      const jwtToken = jwt.sign(payload, 'SECRET');
      response.status(200);
      response.send({ jwtToken });
    }
  }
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