const express = require('express');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/nhmun (Public list with committees)
router.get('/', async (req, res) => {
  try {
    const edition = await getOne('SELECT * FROM nhmun_editions WHERE status = "published" ORDER BY year DESC LIMIT 1');
    if (!edition) {
      return res.json({ edition: null, committees: [] });
    }

    const committees = await query('SELECT * FROM nhmun_committees WHERE edition_id = ? ORDER BY id ASC', [edition.id]);
    return res.json({ edition, committees });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching NHMUN content' });
  }
});

// GET /api/nhmun/admin/all
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const editions = await query('SELECT * FROM nhmun_editions ORDER BY year DESC');
    for (const ed of editions) {
      ed.committees = await query('SELECT * FROM nhmun_committees WHERE edition_id = ? ORDER BY id ASC', [ed.id]);
    }
    return res.json({ editions });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching NHMUN admin data' });
  }
});

// POST /api/nhmun (Admin create edition)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, year, description, hero_media_url, secretariat_info_json, status } = req.body;
    const resDb = await execute(
      `INSERT INTO nhmun_editions (title, year, description, hero_media_url, secretariat_info_json, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title, parseInt(year, 10), description, hero_media_url || '',
        typeof secretariat_info_json === 'object' ? JSON.stringify(secretariat_info_json) : (secretariat_info_json || '{}'),
        status || 'published'
      ]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_NHMUN', 'NHMUN', resDb.lastID, `Created NHMUN edition "${title}"`);
    const newEd = await getOne('SELECT * FROM nhmun_editions WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'NHMUN edition created', edition: newEd });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create NHMUN edition' });
  }
});

// POST /api/nhmun/committee (Admin create committee)
router.post('/committee', authenticateToken, async (req, res) => {
  try {
    const { edition_id, name, code, delegate_count, description, agenda, moderator_info, badge_type } = req.body;
    if (!edition_id || !name || !code || !description || !agenda) {
      return res.status(400).json({ error: 'Edition ID, committee name, code, description, and agenda are required' });
    }

    const resDb = await execute(
      `INSERT INTO nhmun_committees (edition_id, name, code, delegate_count, description, agenda, moderator_info, badge_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [edition_id, name, code, delegate_count || '', description, agenda, moderator_info || '', badge_type || 'PRIMARY']
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_COMMITTEE', 'NHMUN_COMMITTEE', resDb.lastID, `Created MUN committee "${name}"`);
    const newComm = await getOne('SELECT * FROM nhmun_committees WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Committee created', committee: newComm });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create MUN committee' });
  }
});

// PUT /api/nhmun/committee/:id (Admin update committee)
router.put('/committee/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM nhmun_committees WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Committee not found' });
    }

    const { name, code, delegate_count, description, agenda, moderator_info, badge_type } = req.body;
    await execute(
      `UPDATE nhmun_committees SET
        name = ?, code = ?, delegate_count = ?, description = ?, agenda = ?,
        moderator_info = ?, badge_type = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name !== undefined ? name : existing.name,
        code !== undefined ? code : existing.code,
        delegate_count !== undefined ? delegate_count : existing.delegate_count,
        description !== undefined ? description : existing.description,
        agenda !== undefined ? agenda : existing.agenda,
        moderator_info !== undefined ? moderator_info : existing.moderator_info,
        badge_type !== undefined ? badge_type : existing.badge_type,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_COMMITTEE', 'NHMUN_COMMITTEE', id, `Updated MUN committee "${name || existing.name}"`);
    const updated = await getOne('SELECT * FROM nhmun_committees WHERE id = ?', [id]);
    return res.json({ message: 'Committee updated', committee: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update MUN committee' });
  }
});

// DELETE /api/nhmun/committee/:id (Admin delete committee)
router.delete('/committee/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const comm = await getOne('SELECT name FROM nhmun_committees WHERE id = ?', [id]);
    if (!comm) {
      return res.status(404).json({ error: 'Committee not found' });
    }

    await execute('DELETE FROM nhmun_committees WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_COMMITTEE', 'NHMUN_COMMITTEE', id, `Deleted MUN committee "${comm.name}"`);
    return res.json({ message: 'Committee deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete MUN committee' });
  }
});

module.exports = router;
