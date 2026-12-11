const express = require('express');
const { query, getOne } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/audit-logs (Admin list)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const logs = await query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100');
    return res.json({ logs });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// GET /api/stats (Admin Dashboard metrics overview)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const totalEvents = await getOne('SELECT COUNT(*) as count FROM events');
    const publishedEvents = await getOne('SELECT COUNT(*) as count FROM events WHERE status = "published"');
    const draftEvents = await getOne('SELECT COUNT(*) as count FROM events WHERE status = "draft"');
    const committeeCount = await getOne('SELECT COUNT(*) as count FROM committee_members WHERE status = "active"');
    const literaryPieces = await getOne('SELECT COUNT(*) as count FROM literary_pieces WHERE status = "published"');
    const galleryAlbums = await getOne('SELECT COUNT(*) as count FROM gallery_albums WHERE status = "published"');
    const achievementsCount = await getOne('SELECT COUNT(*) as count FROM achievements WHERE status = "published"');
    const recentLogs = await query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10');

    return res.json({
      stats: {
        totalEvents: totalEvents ? totalEvents.count : 0,
        publishedEvents: publishedEvents ? publishedEvents.count : 0,
        draftEvents: draftEvents ? draftEvents.count : 0,
        committeeMembers: committeeCount ? committeeCount.count : 0,
        literaryPieces: literaryPieces ? literaryPieces.count : 0,
        galleryAlbums: galleryAlbums ? galleryAlbums.count : 0,
        achievementsCount: achievementsCount ? achievementsCount.count : 0
      },
      recentLogs
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

module.exports = router;
