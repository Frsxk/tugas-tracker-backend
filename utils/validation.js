// Number.isFinite / Number.isInteger never coerce, so strings, NaN and Infinity are rejected.
const isNumberInRange = (value, min, max) =>
  Number.isFinite(value) && value >= min && value <= max;

const isIntegerInRange = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;

module.exports = { isNumberInRange, isIntegerInRange };
