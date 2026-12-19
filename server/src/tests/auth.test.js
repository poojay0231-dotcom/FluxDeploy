import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import mongoose from 'mongoose';
import mongodbMemoryServer from 'mongodb-memory-server-core';
import request from 'supertest';
import { createApp } from '../app.js';
import User from '../models/User.js';

const { MongoMemoryServer } = mongodbMemoryServer;

let mongo;

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-validation';
  process.env.NODE_ENV = 'test';
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_FROM;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('register, login and protected profile work', async () => {
  const app = createApp();
  const registration = await request(app).post('/api/auth/register').send({
    organizationName: 'Acme Engineering',
    organizationIdentifier: 'acme-engineering',
    name: 'Avery Admin',
    email: 'avery@acme.test',
    password: 'StrongPass123!'
  });

  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.role, 'ADMIN');

  const login = await request(app).post('/api/auth/login').send({
    email: 'avery@acme.test',
    password: 'StrongPass123!'
  });
  assert.equal(login.status, 200);

  const profile = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${login.body.data.token}`);
  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.organization.identifier, 'acme-engineering');
});

test('invalid credentials and protected routes are rejected', async () => {
  const app = createApp();
  const invalid = await request(app).post('/api/auth/login').send({
    email: 'missing@acme.test',
    password: 'wrong-password'
  });
  assert.equal(invalid.status, 401);

  const protectedRoute = await request(app).get('/api/auth/me');
  assert.equal(protectedRoute.status, 401);
});

test('registration normalizes email, rejects duplicates, and validates input', async () => {
  const app = createApp();
  const duplicate = await request(app).post('/api/auth/register').send({
    organizationName: 'Another Org',
    organizationIdentifier: 'another-org',
    name: 'Avery Admin',
    email: 'AVERY@ACME.TEST',
    password: 'StrongPass123!'
  });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, 'EMAIL_ALREADY_REGISTERED');

  const invalidEmail = await request(app).post('/api/auth/register').send({
    organizationName: 'Another Org',
    organizationIdentifier: 'another-org',
    name: 'Taylor User',
    email: 'not-an-email',
    password: 'StrongPass123!'
  });
  assert.equal(invalidEmail.status, 400);
});

test('password reset is generic, hashed, expiring, single-use, and invalidates prior sessions', async () => {
  const app = createApp();
  const registration = await request(app).post('/api/auth/register').send({
    organizationName: 'Reset Test Org',
    organizationIdentifier: 'reset-test-org',
    name: 'Jordan User',
    email: 'jordan@reset.test',
    password: 'InitialPass123!'
  });
  assert.equal(registration.status, 201);

  const capturedLogs = [];
  const originalInfo = console.info;
  let resetToken;
  try {
    console.info = (...values) => capturedLogs.push(values.join(' '));
    const resetRequest = await request(app).post('/api/auth/forgot-password').send({ email: 'JORDAN@RESET.TEST' });
    const unknownRequest = await request(app).post('/api/auth/forgot-password').send({ email: 'missing@reset.test' });
    assert.equal(resetRequest.status, 202);
    assert.deepEqual(unknownRequest.body, resetRequest.body);
    assert.equal(JSON.stringify(resetRequest.body).includes('reset-password/'), false);

    const match = capturedLogs.join('\n').match(/reset-password\/([A-Za-z0-9_-]{43})/);
    assert.ok(match);
    resetToken = match[1];
  } finally {
    console.info = originalInfo;
  }

  const storedUser = await User.findOne({ email: 'jordan@reset.test' }).select('+passwordResetTokenHash +passwordResetExpiresAt');
  assert.equal(storedUser.passwordResetTokenHash, createHash('sha256').update(resetToken).digest('hex'));
  assert.notEqual(storedUser.passwordResetTokenHash, resetToken);
  assert.ok(storedUser.passwordResetExpiresAt > new Date());

  await User.updateOne({ email: 'jordan@reset.test' }, { $set: { passwordResetExpiresAt: new Date(Date.now() - 1000) } });
  const expired = await request(app).post('/api/auth/reset-password').send({ token: resetToken, password: 'ChangedPass123!' });
  assert.equal(expired.status, 400);
  assert.equal(expired.body.error.code, 'INVALID_RESET_TOKEN');

  let nextToken;
  const secondLog = [];
  try {
    console.info = (...values) => secondLog.push(values.join(' '));
    await request(app).post('/api/auth/forgot-password').send({ email: 'jordan@reset.test' });
    nextToken = secondLog.join('\n').match(/reset-password\/([A-Za-z0-9_-]{43})/)?.[1];
  } finally {
    console.info = originalInfo;
  }
  assert.ok(nextToken);

  const oldLogin = await request(app).post('/api/auth/login').send({ email: 'jordan@reset.test', password: 'InitialPass123!' });
  assert.equal(oldLogin.status, 200);
  const reset = await request(app).post('/api/auth/reset-password').send({ token: nextToken, password: 'ChangedPass123!' });
  assert.equal(reset.status, 200);

  const reused = await request(app).post('/api/auth/reset-password').send({ token: nextToken, password: 'ChangedPass123!' });
  assert.equal(reused.status, 400);
  const oldPasswordLogin = await request(app).post('/api/auth/login').send({ email: 'jordan@reset.test', password: 'InitialPass123!' });
  assert.equal(oldPasswordLogin.status, 401);
  const newPasswordLogin = await request(app).post('/api/auth/login').send({ email: 'jordan@reset.test', password: 'ChangedPass123!' });
  assert.equal(newPasswordLogin.status, 200);

  const oldSession = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${oldLogin.body.data.token}`);
  assert.equal(oldSession.status, 401);
});
