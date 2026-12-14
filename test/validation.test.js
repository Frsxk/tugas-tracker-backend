const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRegistration, validateLogin, validateCourse, validateTask } = require('../utils/validation');

const account = { name: 'Alya', username: 'alya_22', email: 'alya@example.com', password: 'secret1' };

test('registration accepts a complete account', () => {
  assert.equal(validateRegistration(account), null);
});

test('registration rejects weak or malformed fields', () => {
  assert.match(validateRegistration({ ...account, password: '' }), /password/);
  assert.match(validateRegistration({ ...account, password: 'x'.repeat(73) }), /72 bytes/);
  assert.match(validateRegistration({ ...account, email: 'not-an-email' }), /email/);
  assert.match(validateRegistration({ ...account, username: 'a b' }), /username/);
  assert.match(validateRegistration({ ...account, name: undefined }), /name/);
  assert.match(validateRegistration(), /name/);
});

test('login needs an identifier and a password', () => {
  assert.equal(validateLogin({ username: 'alya_22', password: 'x' }), null);
  assert.equal(validateLogin({ email: 'alya@example.com', password: 'x' }), null);
  assert.match(validateLogin({ password: 'x' }), /required/);
  assert.match(validateLogin({ username: 'alya_22', password: '' }), /Password/);
});

test('courses need a name and 1-6 SKS unless partially updated', () => {
  assert.equal(validateCourse({ nama: 'Basis Data', sks: 3 }), null);
  assert.match(validateCourse({ nama: '', sks: 3 }), /nama/);
  assert.match(validateCourse({ nama: 'Basis Data', sks: -5 }), /sks/);
  assert.match(validateCourse({ nama: 'Basis Data', sks: '3' }), /sks/);
  assert.equal(validateCourse({ minKehadiran: 75 }, { partial: true }), null);
  assert.match(validateCourse({ totalPertemuan: 40 }, { partial: true }), /totalPertemuan/);
});

test('tasks need a name and a real deadline', () => {
  assert.equal(validateTask({ nama: 'Laporan', deadline: '2026-12-20T16:59:00Z' }), null);
  assert.match(validateTask({ nama: 'Laporan', deadline: 'soon' }), /deadline/);
  assert.match(validateTask({ deadline: '2026-12-20' }), /nama/);
  assert.match(validateTask({ status: 'Done' }, { partial: true }), /status/);
  assert.equal(validateTask({ status: 'COMPLETED' }, { partial: true }), null);
});
