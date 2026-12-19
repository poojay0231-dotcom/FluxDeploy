import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import mongodbMemoryServer from 'mongodb-memory-server-core';
import request from 'supertest';
import { createApp } from '../app.js';

const { MongoMemoryServer } = mongodbMemoryServer;
let mongo;

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  process.env.JWT_SECRET = 'workflow-test-secret-that-is-long-enough';
  process.env.NODE_ENV = 'test';
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function register(app, email, role = 'ADMIN') {
  const response = await request(app).post('/api/auth/register').send({
    organizationName: `Org ${email}`,
    organizationIdentifier: `org-${email.split('@')[0]}`,
    name: role,
    email,
    password: 'StrongPass123!'
  });
  assert.equal(response.status, 201);
  return { token: response.body.data.token, organization: response.body.data.organization };
}

test('project, environment, process, release and approval workflow persists', async () => {
  const app = createApp();
  const admin = await register(app, 'admin@workflow.test');

  const project = await request(app).post('/api/projects').set('Authorization', `Bearer ${admin.token}`).send({
    name: 'Payments API',
    identifier: 'payments-api',
    description: 'Billing service',
    technology: 'Node.js'
  });

  assert.equal(project.status, 201);

  const environment = await request(app).post('/api/environments').set('Authorization', `Bearer ${admin.token}`).send({
    name: 'Production',
    identifier: 'production',
    type: 'PRODUCTION',
    approvalRequired: true
  });
  assert.equal(environment.status, 201);

  const process = await request(app)
    .put(`/api/projects/${project.body.data.id}/process`)
    .set('Authorization', `Bearer ${admin.token}`)
    .send({
      name: 'Standard release',
      steps: [
        { name: 'Validate configuration', order: 0, enabled: true, required: true },
        { name: 'Execute deployment', order: 1, enabled: true, required: true }
      ]
    });
  assert.equal(process.status, 201);

  const release = await request(app).post('/api/releases').set('Authorization', `Bearer ${admin.token}`).send({
    project: project.body.data.id,
    version: '1.0.0',
    channel: 'DEFAULT',
    notes: 'Initial release'
  });
  assert.equal(release.status, 201);

  const published = await request(app)
    .post(`/api/releases/${release.body.data.id}/publish`)
    .set('Authorization', `Bearer ${admin.token}`)
    .send();
  assert.equal(published.status, 200);
  assert.equal(published.body.data.status, 'READY_FOR_DEPLOYMENT');

  const deployment = await request(app).post('/api/deployments').set('Authorization', `Bearer ${admin.token}`).send({
    projectId: project.body.data.id,
    releaseId: release.body.data.id,
    environmentId: environment.body.data.id,
    idempotencyKey: 'payments-1-0-0-production'
  });
  assert.equal(deployment.status, 201);
  assert.equal(deployment.body.data.deployment.status, 'WAITING_FOR_APPROVAL');

  const duplicate = await request(app).post('/api/deployments').set('Authorization', `Bearer ${admin.token}`).send({
    projectId: project.body.data.id,
    releaseId: release.body.data.id,
    environmentId: environment.body.data.id,
    idempotencyKey: 'payments-1-0-0-production'
  });
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.body.duplicated, true);

  const approvals = await request(app).get('/api/approvals').set('Authorization', `Bearer ${admin.token}`);
  assert.equal(approvals.status, 200);
  assert.equal(approvals.body.data.items.length, 1);
});

test('contact requests are validated and persisted without sending email', async () => {
  const app = createApp();
  const response = await request(app).post('/api/contact').send({
    name: 'Taylor Tester',
    email: 'taylor@example.test',
    company: 'Example Co',
    topic: 'INTEGRATION',
    message: 'Please consider a source control integration.'
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.data.status, 'NEW');

  const invalid = await request(app).post('/api/contact').send({
    name: 'T',
    email: 'not-an-email',
    message: 'Short'
  });
  assert.equal(invalid.status, 400);
});
