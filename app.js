require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const mataKuliahRoutes = require('./routes/mataKuliahRoutes');
const tugasRoutes = require('./routes/tugasRoutes');
const komponenNilaiRoutes = require('./routes/komponenNilaiRoutes');
const kehadiranRoutes = require('./routes/kehadiranRoutes');
const { errorHandler } = require('./utils/errors');

const app = express();

// The login rate limit counts attempts per client address. Behind proxies, req.ip is only
// the client's address when Express trusts exactly that many hops. On Render a request passes
// Cloudflare, Render's load balancer and a proxy inside the instance. Trusting fewer keys the
// limit on a proxy's address, shared by many visitors; trusting more lets a forged
// X-Forwarded-For header pick the address.
const DEFAULT_PROXY_HOPS = 3;
const proxyHops = Number(process.env.TRUST_PROXY ?? DEFAULT_PROXY_HOPS);
app.set('trust proxy', Number.isInteger(proxyHops) && proxyHops >= 0 ? proxyHops : DEFAULT_PROXY_HOPS);

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// TEMPORARY: echoes the caller's own address details to calibrate TRUST_PROXY. Remove after.
app.get('/api/debug-ip', (req, res) => {
  res.json({
    ip: req.ip,
    ips: req.ips,
    forwardedFor: req.get('x-forwarded-for') ?? null,
    socket: req.socket.remoteAddress,
    trustProxySetting: process.env.TRUST_PROXY ?? null
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/matakuliah', mataKuliahRoutes);
app.use('/api/tugas', tugasRoutes);
app.use('/api/komponen-nilai', komponenNilaiRoutes);
app.use('/api/kehadiran', kehadiranRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

// Started directly (node app.js) it serves; required by the tests it only exports the app.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
