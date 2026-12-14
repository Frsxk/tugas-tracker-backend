const test = require('node:test');
const assert = require('node:assert/strict');
const { Prisma } = require('@prisma/client');
const { toErrorResponse } = require('../utils/errors');

const known = (code, meta) => new Prisma.PrismaClientKnownRequestError('internal detail', { code, clientVersion: 'test', meta });

test('database details never reach the client', () => {
  const validation = new Prisma.PrismaClientValidationError('Invalid `prisma.user.create()` at /srv/app.js', { clientVersion: 'test' });
  assert.deepEqual(toErrorResponse(validation), { status: 400, message: 'Invalid request' });
  assert.deepEqual(toErrorResponse(new Error('connection refused at 10.0.0.5')), { status: 500, message: 'Something went wrong' });
});

test('a duplicate value names only the field', () => {
  assert.deepEqual(toErrorResponse(known('P2002', { target: ['email'] })), { status: 409, message: 'That email is already taken' });
});

test('malformed JSON is a client error', () => {
  const err = Object.assign(new SyntaxError('Unexpected end of JSON input'), { type: 'entity.parse.failed', status: 400, expose: true });
  assert.deepEqual(toErrorResponse(err), { status: 400, message: 'Request body must be valid JSON' });
});
