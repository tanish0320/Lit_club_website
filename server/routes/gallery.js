const express = require('express');
const slugify = require('slugify');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/gallery (Public albums & photos)
router.get('/', async (req, res) => {
  try {
    const albums = await query('SELECT * FROM gallery_albums WHERE status = "published" ORDER BY display_order ASC, id DESC');
    for (const alb of albums) {
      alb.photos = await query('SELECT * FROM media WHERE album_id = ? ORDER BY id ASC', [alb.id]);
    }
    return res.json({ albums });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching gallery' });
  }
});

// GET /api/gallery/admin/all (Admin view)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const albums = await query('SELECT * FROM gallery_albums ORDER BY display_order ASC, id DESC');
    for (const alb of albums) {
      alb.photos = await query('SELECT * FROM media WHERE album_id = ? ORDER BY id ASC', [alb.id]);
    }
    return res.json({ albums });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching admin gallery' });
  }
});

// POST /api/gallery/album (Admin create album)
router.post('/album', authenticateToken, async (req, res) => {
  try {
    const { title, date_str, description, cover_image_url, status, display_order } = req.body;
    if (!title || !date_str) {
      return res.status(400).json({ error: 'Album title and date string are required' });
    }

    let slug = slugify(title, { lower: true, strict: true });
    const exists = await getOne('SELECT id FROM gallery_albums WHERE slug = ?', [slug]);
    if (exists) slug = `${slug}-${Date.now()}`;

    const resDb = await execute(
      `INSERT INTO gallery_albums (title, slug, date_str, description, cover_image_url, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, date_str, description || '', cover_image_url || '', status || 'published', display_order || 0]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_ALBUM', 'GALLERY', resDb.lastID, `Created gallery album "${title}"`);
    const newAlb = await getOne('SELECT * FROM gallery_albums WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Album created', album: newAlb });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create gallery album' });
  }
});

// PUT /api/gallery/album/:id (Admin update album)
router.put('/album/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM gallery_albums WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const { title, date_str, description, cover_image_url, status, display_order } = req.body;
    await execute(
      `UPDATE gallery_albums SET
        title = ?, date_str = ?, description = ?, cover_image_url = ?, status = ?, display_order = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        date_str !== undefined ? date_str : existing.date_str,
        description !== undefined ? description : existing.description,
        cover_image_url !== undefined ? cover_image_url : existing.cover_image_url,
        status !== undefined ? status : existing.status,
        display_order !== undefined ? display_order : existing.display_order,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_ALBUM', 'GALLERY', id, `Updated gallery album "${title || existing.title}"`);
    const updated = await getOne('SELECT * FROM gallery_albums WHERE id = ?', [id]);
    return res.json({ message: 'Album updated', album: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update gallery album' });
  }
});

// DELETE /api/gallery/album/:id (Admin delete album)
router.delete('/album/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const alb = await getOne('SELECT title FROM gallery_albums WHERE id = ?', [id]);
    if (!alb) {
      return res.status(404).json({ error: 'Album not found' });
    }

    await execute('DELETE FROM gallery_albums WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_ALBUM', 'GALLERY', id, `Deleted gallery album "${alb.title}"`);
    return res.json({ message: 'Album deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete gallery album' });
  }
});

module.exports = router;
