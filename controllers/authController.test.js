const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const database = require('../config/db');

process.env.JWT_SECRET = 'auth-controller-test-secret';

let mockDatabase;
database.getDB = () => mockDatabase;

const { signup, login } = require('./authController');

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  send(body) {
    this.body = body;
    return this;
  }
});

test('signup trims usernames, creates a user ID, hashes the password, and returns a token', async () => {
  let insertedUser;
  mockDatabase = {
    async get(sql, params) {
      assert.match(sql, /COLLATE NOCASE/);
      assert.deepEqual(params, ['new diner']);
      return undefined;
    },
    async run(sql, params) {
      assert.match(sql, /INSERT INTO user \(id, username, password\)/);
      insertedUser = { id: params[0], username: params[1], password: params[2] };
    }
  };
  const response = createResponse();

  await signup({
    body: { username: '  new diner  ', password: 'a-secure-password' }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(insertedUser.username, 'new diner');
  assert.match(insertedUser.id, /^[0-9a-f-]{36}$/i);
  assert.notEqual(insertedUser.password, 'a-secure-password');
  assert.equal(await bcrypt.compare('a-secure-password', insertedUser.password), true);
  assert.equal(jwt.verify(response.body.jwtToken, process.env.JWT_SECRET).username, 'new diner');
});

test('signup rejects an existing username without inserting another user', async () => {
  let inserted = false;
  mockDatabase = {
    async get() {
      return { id: 'existing-id' };
    },
    async run() {
      inserted = true;
    }
  };
  const response = createResponse();

  await signup({
    body: { username: 'Existing Diner', password: 'a-secure-password' }
  }, response);

  assert.equal(response.statusCode, 409);
  assert.equal(response.body.error, 'That username is already registered');
  assert.equal(inserted, false);
});

test('login accepts the username case-insensitively and issues a token', async () => {
  const storedPassword = await bcrypt.hash('a-secure-password', 4);
  mockDatabase = {
    async get(sql, params) {
      assert.match(sql, /COLLATE NOCASE/);
      assert.deepEqual(params, ['diner']);
      return { username: 'Diner', password: storedPassword };
    }
  };
  const response = createResponse();

  await login({
    body: { username: ' diner ', password: 'a-secure-password' }
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.equal(jwt.verify(response.body.jwtToken, process.env.JWT_SECRET).username, 'Diner');
});

test('login rejects an incorrect password', async () => {
  const storedPassword = await bcrypt.hash('a-secure-password', 4);
  mockDatabase = {
    async get() {
      return { username: 'Diner', password: storedPassword };
    }
  };
  const response = createResponse();

  await login({
    body: { username: 'Diner', password: 'incorrect-password' }
  }, response);

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.error, 'Username or password is incorrect');
});
