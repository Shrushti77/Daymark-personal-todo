process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
process.env.JWT_SECRET = 'test-only-secret-that-is-not-used-outside-this-test';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

let server;
let origin;

test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

async function request(path, { method = 'GET', cookie, body } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${origin}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  const setCookie = response.headers.get('set-cookie');
  return {
    status: response.status,
    payload,
    cookie: setCookie ? setCookie.split(';')[0] : cookie,
    rawSetCookie: setCookie,
  };
}

test('two users remain isolated across task read, edit, completion and delete operations', async () => {
  const alice = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Alice Example', email: `alice-${Date.now()}@example.test`, password: 'first-password-123' },
  });
  assert.equal(alice.status, 201);
  assert.ok(alice.cookie?.startsWith('daymark_session='), 'registration must set the HttpOnly session cookie');
  assert.equal(alice.payload.user.name, 'Alice Example');
  assert.equal('passwordHash' in alice.payload.user, false, 'password hashes must not appear in API responses');

  const task = await request('/api/tasks', {
    method: 'POST',
    cookie: alice.cookie,
    body: {
      title: 'Alice private task',
      description: 'Only Alice should be able to change this.',
      priority: 'high',
      dueAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  assert.equal(task.status, 201);
  const taskId = task.payload.task.id;
  assert.ok(taskId);
  assert.equal(task.payload.task.completed, false);
  assert.equal(task.payload.task.completedAt, null);

  const bob = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Bob Example', email: `bob-${Date.now()}@example.test`, password: 'second-password-456' },
  });
  assert.equal(bob.status, 201);
  assert.notEqual(bob.payload.user.id, alice.payload.user.id);

  const bobListBefore = await request('/api/tasks', { cookie: bob.cookie });
  assert.equal(bobListBefore.status, 200);
  assert.deepEqual(bobListBefore.payload.tasks, [], 'Bob must not see Alice tasks in his list');

  const forbiddenRead = await request(`/api/tasks/${taskId}`, { cookie: bob.cookie });
  assert.equal(forbiddenRead.status, 404, 'cross-user reads should not reveal whether a task exists');

  const forbiddenEdit = await request(`/api/tasks/${taskId}`, {
    method: 'PATCH', cookie: bob.cookie, body: { title: 'Bob changed this' },
  });
  assert.equal(forbiddenEdit.status, 404, 'cross-user edits must be rejected');

  const forbiddenComplete = await request(`/api/tasks/${taskId}`, {
    method: 'PATCH', cookie: bob.cookie, body: { completed: true },
  });
  assert.equal(forbiddenComplete.status, 404, 'cross-user completion must be rejected');

  const forbiddenDelete = await request(`/api/tasks/${taskId}`, { method: 'DELETE', cookie: bob.cookie });
  assert.equal(forbiddenDelete.status, 404, 'cross-user deletion must be rejected');

  const aliceStillOwnsTask = await request(`/api/tasks/${taskId}`, { cookie: alice.cookie });
  assert.equal(aliceStillOwnsTask.status, 200);
  assert.equal(aliceStillOwnsTask.payload.task.title, 'Alice private task');
  assert.equal(aliceStillOwnsTask.payload.task.completed, false);

  const forgedOwnership = await request('/api/tasks', {
    method: 'POST', cookie: bob.cookie,
    body: {
      userId: alice.payload.user.id,
      title: 'Bob task with forged owner field',
      description: '',
      priority: 'low',
      dueAt: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      completed: false,
    },
  });
  assert.equal(forgedOwnership.status, 201);
  const bobListAfter = await request('/api/tasks', { cookie: bob.cookie });
  assert.equal(bobListAfter.payload.tasks.length, 1);
  assert.equal(bobListAfter.payload.tasks[0].id, forgedOwnership.payload.task.id);
  assert.notEqual(bobListAfter.payload.tasks[0].id, taskId);

  const ownEdit = await request(`/api/tasks/${taskId}`, {
    method: 'PATCH', cookie: alice.cookie, body: { title: 'Alice updated her task' },
  });
  assert.equal(ownEdit.status, 200);
  assert.equal(ownEdit.payload.task.title, 'Alice updated her task');

  const ownComplete = await request(`/api/tasks/${taskId}`, {
    method: 'PATCH', cookie: alice.cookie, body: { completed: true },
  });
  assert.equal(ownComplete.status, 200);
  assert.equal(ownComplete.payload.task.completed, true);
  assert.ok(Number.isFinite(Date.parse(ownComplete.payload.task.completedAt)), 'completion should record a timestamp');

  const ownReopen = await request(`/api/tasks/${taskId}`, {
    method: 'PATCH', cookie: alice.cookie, body: { completed: false },
  });
  assert.equal(ownReopen.status, 200);
  assert.equal(ownReopen.payload.task.completed, false);
  assert.equal(ownReopen.payload.task.completedAt, null);

  const ownDelete = await request(`/api/tasks/${taskId}`, { method: 'DELETE', cookie: alice.cookie });
  assert.equal(ownDelete.status, 200);
  const aliceListAfter = await request('/api/tasks', { cookie: alice.cookie });
  assert.deepEqual(aliceListAfter.payload.tasks, []);

  const noCookie = await request('/api/tasks');
  assert.equal(noCookie.status, 401, 'task routes must reject unauthenticated requests');
  const sessionProbe = await request('/api/auth/me');
  assert.equal(sessionProbe.status, 200);
  assert.equal(sessionProbe.payload.user, null);
});

test('auth, profile and password endpoints validate data and do not expose credentials', async () => {
  const email = `profile-${Date.now()}@example.test`;
  const registered = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Profile User', email, password: 'original-password-12' },
  });
  assert.equal(registered.status, 201);

  const profile = await request('/api/profile', {
    method: 'PATCH', cookie: registered.cookie,
    body: { name: 'Updated Profile', email },
  });
  assert.equal(profile.status, 200);
  assert.equal(profile.payload.user.name, 'Updated Profile');

  const badCurrentPassword = await request('/api/profile/password', {
    method: 'PATCH', cookie: registered.cookie,
    body: { currentPassword: 'not-the-password', newPassword: 'a-new-password-123' },
  });
  assert.equal(badCurrentPassword.status, 400);

  const changedPassword = await request('/api/profile/password', {
    method: 'PATCH', cookie: registered.cookie,
    body: { currentPassword: 'original-password-12', newPassword: 'a-new-password-123' },
  });
  assert.equal(changedPassword.status, 200);

  const loggedOut = await request('/api/auth/logout', { method: 'POST', cookie: registered.cookie, body: {} });
  assert.equal(loggedOut.status, 200);
  assert.match(loggedOut.rawSetCookie || '', /daymark_session=;/, 'logout must send a cookie-clearing header');
  const loggedOutMe = await request('/api/auth/me');
  assert.equal(loggedOutMe.status, 200);
  assert.equal(loggedOutMe.payload.user, null, 'the session probe returns no user when the browser is signed out');

  const oldPasswordLogin = await request('/api/auth/login', {
    method: 'POST', body: { email, password: 'original-password-12' },
  });
  assert.equal(oldPasswordLogin.status, 401);
  const newPasswordLogin = await request('/api/auth/login', {
    method: 'POST', body: { email, password: 'a-new-password-123' },
  });
  assert.equal(newPasswordLogin.status, 200);
});
