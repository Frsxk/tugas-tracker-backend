// Exercises the HTTP layer without a database: every request here is answered before a query runs.
const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET ??= 'test-secret';
const app = require('../app');

let server;
let base;
test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
test.after(() => server.close());

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });

test('malformed JSON gets a 400', async () => {
  const res = await post('/auth/login', '{"username":');
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Request body must be valid JSON' });
});

test('responses carry security headers and the frontend origin', async () => {
  const res = await fetch(base + '/matakuliah', { headers: { Origin: 'http://localhost:3000' } });
  assert.equal(res.status, 401);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('access-control-allow-origin'), process.env.FRONTEND_URL || 'http://localhost:3000');
});

test('failed logins are limited per client', async () => {
  const attempt = () => post('/auth/login', JSON.stringify({ username: 'someone', password: '' }));
  for (let i = 0; i < 10; i++) assert.equal((await attempt()).status, 400);
  const blocked = await attempt();
  assert.equal(blocked.status, 429);
  assert.match((await blocked.json()).error, /Too many failed login attempts/);
});
