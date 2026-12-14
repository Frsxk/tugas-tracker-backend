// Number.isFinite / Number.isInteger never coerce, so strings, NaN and Infinity are rejected.
const isNumberInRange = (value, min, max) =>
  Number.isFinite(value) && value >= min && value <= max;

const isIntegerInRange = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;

const isTrimmedLengthInRange = (value, min, max) =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// bcrypt ignores everything after the first 72 bytes of a password.
const MAX_PASSWORD_BYTES = 72;

const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

const optional = (value, validator) => (value === undefined ? null : validator(value));

const validateText = (field, min, max) => (value) =>
  isTrimmedLengthInRange(value, min, max) ? null : `${field} must be ${min}-${max} characters`;

const validateDeskripsi = (max) => (value) =>
  value === null || (typeof value === 'string' && value.length <= max)
    ? null
    : `deskripsi must be a string of at most ${max} characters, or null`;

const validateRegistration = ({ name, username, email, password } = {}) => {
  if (!isTrimmedLengthInRange(name, 2, 100)) return 'name must be 2-100 characters';
  if (typeof username !== 'string' || !USERNAME_PATTERN.test(username.trim())) {
    return 'username must be 3-30 letters, numbers, dots, dashes or underscores';
  }
  if (typeof email !== 'string' || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    return 'email must be a valid email address';
  }
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    return 'password must be at least 6 characters and at most 72 bytes';
  }
  return null;
};

const validateLogin = ({ username, email, password } = {}) => {
  const identifier = username ?? email;
  if (typeof identifier !== 'string' || identifier.trim() === '') return 'Username or email is required';
  if (typeof password !== 'string' || password === '') return 'Password is required';
  return null;
};

/** Course fields. With partial, every field may be left out, as in an update. */
const validateCourse = (body = {}, { partial = false } = {}) => {
  const { nama, deskripsi, sks, totalPertemuan, minKehadiran } = body;
  const required = (value, validator) => (partial ? optional(value, validator) : validator(value));
  return (
    required(nama, validateText('nama', 3, 100)) ??
    required(sks, (v) => (isIntegerInRange(v, 1, 6) ? null : 'sks must be an integer between 1 and 6')) ??
    optional(deskripsi, validateDeskripsi(500)) ??
    optional(totalPertemuan, (v) =>
      isIntegerInRange(v, 1, 32) ? null : 'totalPertemuan must be an integer between 1 and 32') ??
    optional(minKehadiran, (v) =>
      isIntegerInRange(v, 0, 100) ? null : 'minKehadiran must be an integer between 0 and 100')
  );
};

/** Task fields other than mataKuliahId, which needs an ownership lookup. */
const validateTask = (body = {}, { partial = false } = {}) => {
  const { nama, deskripsi, status, deadline } = body;
  const required = (value, validator) => (partial ? optional(value, validator) : validator(value));
  return (
    required(nama, validateText('nama', 3, 200)) ??
    required(deadline, (v) =>
      (typeof v === 'string' || typeof v === 'number') && !Number.isNaN(new Date(v).getTime())
        ? null
        : 'deadline must be a valid date') ??
    optional(status, (v) => (TASK_STATUSES.includes(v) ? null : `status must be one of ${TASK_STATUSES.join(', ')}`)) ??
    optional(deskripsi, validateDeskripsi(1000))
  );
};

const trimIfString = (value) => (typeof value === 'string' ? value.trim() : value);

module.exports = {
  isNumberInRange,
  isIntegerInRange,
  validateRegistration,
  validateLogin,
  validateCourse,
  validateTask,
  trimIfString,
};
