const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/mongoose-connection');
const userRouter = require('./routes/userRouter');
const citizenRouter = require('./routes/citizenRouter');
const departmentRouter = require('./routes/departmentRouter');

const isProd = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 5000;

// Fail fast on missing secrets instead of failing on the first login.
if (isProd && !process.env.JWT_KEY) {
  console.error('JWT_KEY is required in production');
  process.exit(1);
}

const app = express();
// Render (and most hosts) terminate HTTPS at a proxy; needed for secure cookies.
app.set('trust proxy', 1);

app.use(cookieParser());

// Same-origin in production (Express serves the React build), so CORS is only
// needed for local dev or if the frontend is hosted elsewhere (set CORS_ORIGINS).
const extraOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', ...extraOrigins],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/users', userRouter);
app.use('/api/citizen', citizenRouter);
app.use('/api/department', departmentRouter);

// Serve the built React app (frontend/dist) when it exists.
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  // SPA fallback so refreshing /login, /admin, etc. loads the React app.
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('backend is running...');
  });
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
