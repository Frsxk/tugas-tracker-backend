const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const controller = require('../controllers/authController');

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// Only failed attempts count, so a student who logs in normally is never slowed down.
const loginLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many failed login attempts. Try again in 15 minutes.' }
});

const registerLimiter = rateLimit({
  windowMs: ONE_HOUR,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many sign-ups from this network. Try again in an hour.' }
});

router.post('/register', registerLimiter, controller.register);
router.post('/login', loginLimiter, controller.login);
router.post('/logout', controller.logout);

module.exports = router;
