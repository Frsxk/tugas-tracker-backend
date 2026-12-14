const { Prisma } = require('@prisma/client');

/**
 * Maps an error to what the client may see. Prisma's own messages include
 * server paths, source lines and query arguments, so they never reach the client.
 */
function toErrorResponse(err) {
  if (err?.type === 'entity.parse.failed') {
    return { status: 400, message: 'Request body must be valid JSON' };
  }
  // Errors from express.json() and other http-errors carry a 4xx status.
  if (Number.isInteger(err?.status) && err.status >= 400 && err.status < 500) {
    return { status: err.status, message: err.expose ? err.message : 'Bad request' };
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = [].concat(err.meta?.target ?? [])[0];
      return { status: 409, message: field ? `That ${field} is already taken` : 'That record already exists' };
    }
    if (err.code === 'P2025') return { status: 404, message: 'Not found' };
  }
  if (err instanceof Prisma.PrismaClientValidationError) {
    return { status: 400, message: 'Invalid request' };
  }
  return { status: 500, message: 'Something went wrong' };
}

// Express 5 passes errors thrown in async handlers here, so controllers need no try/catch.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const { status, message } = toErrorResponse(err);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
}

module.exports = { errorHandler, toErrorResponse };
