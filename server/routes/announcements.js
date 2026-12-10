const express = require('express');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/announcements (Public active announcements)
router.get('/', async (req, res) => {
  try {
    const list = await query('SELECT * FROM announcements WHERE status = "active" ORDER BY display_order ASC, id DESC');
    return res.json({ announcements: list });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching announcements' });
  }
});

// GET /api/announcements/admin/all (Admin list)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const list = await query('SELECT * FROM announcements ORDER BY display_order ASC, id DESC');
    return res.json({ announcements: list });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching admin announcements' });
  }
});

// POST /api/announcements (Admin create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, message, cta_text, cta_url, status, display_order } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'Announcement title and message are required' });
    }

    const resDb = await execute(
      `INSERT INTO announcements (title, message, cta_text, cta_url, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, message, cta_text || '', cta_url || '', status || 'active', display_order || 0]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_ANNOUNCEMENT', 'ANNOUNCEMENT', resDb.lastID, `Created announcement "${title}"`);
    const newAnc = await getOne('SELECT * FROM announcements WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Announcement created', announcement: newAnc });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create announcement' });
  }
});

// PUT /api/announcements/:id (Admin update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM announcements WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    const { title, message, cta_text, cta_url, status, display_order } = req.body;
    await execute(
      `UPDATE announcements SET
        title = ?, message = ?, cta_text = ?, cta_url = ?, status = ?, display_order = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        message !== undefined ? message : existing.message,
        cta_text !== undefined ? cta_text : existing.cta_text,
        cta_url !== undefined ? cta_url : existing.cta_url,
        status !== undefined ? status : existing.status,
        display_order !== undefined ? display_order : existing.display_order,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_ANNOUNCEMENT', 'ANNOUNCEMENT', id, `Updated announcement "${title || existing.title}"`);
    const updated = await getOne('SELECT * FROM announcements WHERE id = ?', [id]);
    return res.json({ message: 'Announcement updated', announcement: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update announcement' });
  }
});

// DELETE /api/announcements/:id (Admin delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT title FROM announcements WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await execute('DELETE FROM announcements WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_ANNOUNCEMENT', 'ANNOUNCEMENT', id, `Deleted announcement "${existing.title}"`);
    return res.json({ message: 'Announcement deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

module.exports = router;
