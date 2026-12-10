const express = require('express');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/initium (Public list)
router.get('/', async (req, res) => {
  try {
    const editions = await query('SELECT * FROM initium_editions WHERE status = "published" ORDER BY year DESC');
    return res.json({ editions });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching Initium editions' });
  }
});

// GET /api/initium/admin/all (Admin list)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const editions = await query('SELECT * FROM initium_editions ORDER BY year DESC');
    return res.json({ editions });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching Initium editions' });
  }
});

// POST /api/initium (Admin create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status } = req.body;
    if (!title || !year || !theme || !description) {
      return res.status(400).json({ error: 'Title, year, theme, and description are required' });
    }

    const resDb = await execute(
      `INSERT INTO initium_editions (
        title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, parseInt(year, 10), theme, description, hero_poster_url || '',
        typeof prize_categories_json === 'object' ? JSON.stringify(prize_categories_json) : (prize_categories_json || '[]'),
        rules_pdf_url || '',
        typeof reports_json === 'object' ? JSON.stringify(reports_json) : (reports_json || '[]'),
        status || 'published'
      ]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_INITIUM', 'INITIUM', resDb.lastID, `Created Initium edition "${title}"`);

    const edition = await getOne('SELECT * FROM initium_editions WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Initium edition created', edition });
  } catch (err) {
    console.error('Error creating Initium edition:', err);
    return res.status(500).json({ error: 'Failed to create Initium edition' });
  }
});

// PUT /api/initium/:id (Admin update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM initium_editions WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Initium edition not found' });
    }

    const { title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status } = req.body;

    await execute(
      `UPDATE initium_editions SET
        title = ?, year = ?, theme = ?, description = ?, hero_poster_url = ?,
        prize_categories_json = ?, rules_pdf_url = ?, reports_json = ?, status = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        year !== undefined ? parseInt(year, 10) : existing.year,
        theme !== undefined ? theme : existing.theme,
        description !== undefined ? description : existing.description,
        hero_poster_url !== undefined ? hero_poster_url : existing.hero_poster_url,
        prize_categories_json !== undefined ? (typeof prize_categories_json === 'object' ? JSON.stringify(prize_categories_json) : prize_categories_json) : existing.prize_categories_json,
        rules_pdf_url !== undefined ? rules_pdf_url : existing.rules_pdf_url,
        reports_json !== undefined ? (typeof reports_json === 'object' ? JSON.stringify(reports_json) : reports_json) : existing.reports_json,
        status !== undefined ? status : existing.status,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_INITIUM', 'INITIUM', id, `Updated Initium edition "${title || existing.title}"`);

    const updated = await getOne('SELECT * FROM initium_editions WHERE id = ?', [id]);
    return res.json({ message: 'Initium edition updated', edition: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update Initium edition' });
  }
});

// DELETE /api/initium/:id (Admin delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT title FROM initium_editions WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Initium edition not found' });
    }

    await execute('DELETE FROM initium_editions WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_INITIUM', 'INITIUM', id, `Deleted Initium edition "${existing.title}"`);

    return res.json({ message: 'Initium edition deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete Initium edition' });
  }
});

module.exports = router;
