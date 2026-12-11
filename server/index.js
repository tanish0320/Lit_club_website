const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { initSchema } = require('./db');

// Import routes
const authRoutes = require('./routes/auth');
const eventsRoutes = require('./routes/events');
const initiumRoutes = require('./routes/initium');
const nhmunRoutes = require('./routes/nhmun');
const literaryWallRoutes = require('./routes/literaryWall');
const committeeRoutes = require('./routes/committee');
const galleryRoutes = require('./routes/gallery');
const mediaRoutes = require('./routes/media');
const homepageRoutes = require('./routes/homepage');
const announcementsRoutes = require('./routes/announcements');
const auditLogRoutes = require('./routes/auditLog');
const wordplayRoutes = require('./routes/wordplay');
const achievementsRoutes = require('./routes/achievements');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware setup
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded media files
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/initium', initiumRoutes);
app.use('/api/nhmun', nhmunRoutes);
app.use('/api/literary-wall', literaryWallRoutes);
app.use('/api/committee', committeeRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/homepage', homepageRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/wordplay', wordplayRoutes);
app.use('/api/achievements', achievementsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Serve frontend in production mode
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback all non-API GET requests to frontend index.html for client-side routing
app.use((req, res) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Resource not found' });
  }
  const indexPath = path.join(distPath, 'index.html');
  if (require('fs').existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.send('NHCE Literary Club Backend API Server is running on port ' + PORT);
});

// Start Server
const start = async () => {
  await initSchema();
  app.listen(PORT, () => {
    console.log(`NHCE Literary Club Backend Server listening on port ${PORT}`);
  });
};

start();
