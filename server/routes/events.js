const express = require('express');
const slugify = require('slugify');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/events (Public list)
router.get('/', async (req, res) => {
  try {
    const { year, category, search } = req.query;
    let sql = 'SELECT * FROM events WHERE status = "published"';
    const params = [];

    if (year && year !== 'ALL') {
      sql += ' AND year = ?';
      params.push(parseInt(year, 10));
    }
    if (category && category !== 'ALL') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR short_description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY year DESC, display_order ASC, id DESC';

    const events = await query(sql, params);
    return res.json({ events });
  } catch (err) {
    console.error('Error fetching events:', err);
    return res.status(500).json({ error: 'Database error fetching events' });
  }
});

// GET /api/events/admin/all (Admin view)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const events = await query('SELECT * FROM events ORDER BY year DESC, display_order ASC, id DESC');
    return res.json({ events });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching events' });
  }
});

// GET /api/events/:slug
router.get('/:slug', async (req, res) => {
  try {
    const event = await getOne('SELECT * FROM events WHERE slug = ? OR id = ?', [req.params.slug, req.params.slug]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.json({ event });
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching event detail' });
  }
});

// POST /api/events (Admin Create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title, date_start, date_end, year, category, venue, short_description,
      full_description, poster_url, report_pdf_url, prize_info, rules,
      registration_link, is_featured, status, display_order
    } = req.body;

    if (!title || !date_start || !venue || !short_description) {
      return res.status(400).json({ error: 'Title, start date, venue, and short description are required' });
    }

    let slug = slugify(title, { lower: true, strict: true });
    const slugExists = await getOne('SELECT id FROM events WHERE slug = ?', [slug]);
    if (slugExists) {
      slug = `${slug}-${Date.now()}`;
    }

    const targetYear = year ? parseInt(year, 10) : new Date().getFullYear();
    let finalOrder = parseInt(display_order, 10);
    if (!finalOrder || Number.isNaN(finalOrder) || finalOrder <= 0) {
      const maxRow = await getOne('SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM events WHERE year = ?', [targetYear]);
      finalOrder = (maxRow?.maxOrder || 0) + 1;
    }

    const resDb = await execute(
      `INSERT INTO events (
        title, slug, date_start, date_end, year, category, venue, short_description,
        full_description, poster_url, report_pdf_url, prize_info, rules,
        registration_link, is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, slug, date_start, date_end || null, targetYear, category || 'General', venue, short_description,
        full_description || '', poster_url || '', report_pdf_url || '', prize_info || '', rules || '',
        registration_link || '', is_featured ? 1 : 0, status || 'published', finalOrder
      ]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_EVENT', 'EVENT', resDb.lastID, `Created event "${title}"`);

    const newEvent = await getOne('SELECT * FROM events WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Event created successfully', event: newEvent });
  } catch (err) {
    console.error('Create event error:', err);
    return res.status(500).json({ error: 'Failed to create event' });
  }
});

// PUT /api/events/:id (Admin Update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM events WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const {
      title, date_start, date_end, year, category, venue, short_description,
      full_description, poster_url, report_pdf_url, prize_info, rules,
      registration_link, is_featured, status, display_order
    } = req.body;

    await execute(
      `UPDATE events SET
        title = ?, date_start = ?, date_end = ?, year = ?, category = ?, venue = ?,
        short_description = ?, full_description = ?, poster_url = ?, report_pdf_url = ?,
        prize_info = ?, rules = ?, registration_link = ?, is_featured = ?, status = ?,
        display_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        date_start !== undefined ? date_start : existing.date_start,
        date_end !== undefined ? date_end : existing.date_end,
        year !== undefined ? year : existing.year,
        category !== undefined ? category : existing.category,
        venue !== undefined ? venue : existing.venue,
        short_description !== undefined ? short_description : existing.short_description,
        full_description !== undefined ? full_description : existing.full_description,
        poster_url !== undefined ? poster_url : existing.poster_url,
        report_pdf_url !== undefined ? report_pdf_url : existing.report_pdf_url,
        prize_info !== undefined ? prize_info : existing.prize_info,
        rules !== undefined ? rules : existing.rules,
        registration_link !== undefined ? registration_link : existing.registration_link,
        is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
        status !== undefined ? status : existing.status,
        display_order !== undefined ? display_order : existing.display_order,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_EVENT', 'EVENT', id, `Updated event "${title || existing.title}"`);

    const updated = await getOne('SELECT * FROM events WHERE id = ?', [id]);
    return res.json({ message: 'Event updated successfully', event: updated });
  } catch (err) {
    console.error('Update event error:', err);
    return res.status(500).json({ error: 'Failed to update event' });
  }
});

// POST /api/events/:id/duplicate (Admin Duplicate)
router.post('/:id/duplicate', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const ev = await getOne('SELECT * FROM events WHERE id = ?', [id]);
    if (!ev) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const newTitle = `${ev.title} (Copy)`;
    const newSlug = slugify(newTitle, { lower: true, strict: true }) + '-' + Date.now();

    const resDb = await execute(
      `INSERT INTO events (
        title, slug, date_start, date_end, year, category, venue, short_description,
        full_description, poster_url, report_pdf_url, prize_info, rules,
        registration_link, is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newTitle, newSlug, ev.date_start, ev.date_end, ev.year, ev.category, ev.venue,
        ev.short_description, ev.full_description, ev.poster_url, ev.report_pdf_url,
        ev.prize_info, ev.rules, ev.registration_link, 0, 'draft', ev.display_order + 1
      ]
    );

    await logAudit(req.user.id, req.user.name, 'DUPLICATE_EVENT', 'EVENT', resDb.lastID, `Duplicated event "${ev.title}"`);

    const duplicated = await getOne('SELECT * FROM events WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Event duplicated', event: duplicated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to duplicate event' });
  }
});

// DELETE /api/events/:id (Admin Delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT title FROM events WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    await execute('DELETE FROM events WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_EVENT', 'EVENT', id, `Deleted event "${existing.title}"`);

    return res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete event' });
  }
});

module.exports = router;
