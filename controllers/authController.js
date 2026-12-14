const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const { validateLogin, validateRegistration } = require('../utils/validation');

// Matches the 24-hour session the frontend keeps.
const TOKEN_LIFETIME = '24h';

const signIn = (user) => ({
  token: jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_LIFETIME }),
  user: { id: user.id, email: user.email, name: user.name, username: user.username }
});

exports.register = async (req, res) => {
  const body = req.body ?? {};
  const error = validateRegistration(body);
  if (error) return res.status(400).json({ error });

  const user = await prisma.user.create({
    data: {
      email: body.email.trim(),
      password: await bcrypt.hash(body.password, 10),
      name: body.name.trim(),
      username: body.username.trim()
    }
  });
  res.status(201).json(signIn(user));
};

exports.login = async (req, res) => {
  const body = req.body ?? {};
  const error = validateLogin(body);
  if (error) return res.status(400).json({ error });

  // validateLogin checked whichever of the two is present, preferring username.
  const where = body.username != null ? { username: body.username.trim() } : { email: body.email.trim() };
  const user = await prisma.user.findUnique({ where });
  if (!user || !(await bcrypt.compare(body.password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json(signIn(user));
};

// Tokens are stateless, so the client discards its copy and the token lapses within 24 hours.
exports.logout = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
