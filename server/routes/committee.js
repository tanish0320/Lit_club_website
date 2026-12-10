const express = require('express');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/committee (Public active committee members)
router.get('/', async (req, res) => {
  try {
    const { academic_year } = req.query;
    let sql = 'SELECT * FROM committee_members WHERE status = "active"';
    const params = [];
    if (academic_year && academic_year !== 'ALL') {
      sql += ' AND academic_year = ?';
      params.push(academic_year);
    }
    sql += ' ORDER BY academic_year DESC, display_order ASC, id ASC';
    const members = await query(sql, params);
    return res.json({ members });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching committee members' });
  }
});

// GET /api/committee/admin/all (Admin all members)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const members = await query('SELECT * FROM committee_members ORDER BY display_order ASC, id ASC');
    return res.json({ members });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching admin committee members' });
  }
});

// POST /api/committee (Admin Create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, role, academic_year, department, photograph_url, short_bio, quote, favorite_book, social_links_json, display_order, status } = req.body;
    if (!name || !role || !department || !short_bio) {
      return res.status(400).json({ error: 'Name, role, department, and short bio are required' });
    }

    const resDb = await execute(
      `INSERT INTO committee_members (
        name, role, academic_year, department, photograph_url, short_bio, quote, favorite_book, social_links_json, display_order, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, role, academic_year || '2024-25', department, photograph_url || '',
        short_bio, quote || '', favorite_book || '',
        typeof social_links_json === 'object' ? JSON.stringify(social_links_json) : (social_links_json || '{}'),
        display_order || 0, status || 'active'
      ]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_COMMITTEE_MEMBER', 'COMMITTEE', resDb.lastID, `Created committee member "${name}"`);
    const newMember = await getOne('SELECT * FROM committee_members WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Committee member created', member: newMember });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create committee member' });
  }
});

// PUT /api/committee/reorder (Admin Bulk Reorder Committee Members)
router.put('/reorder', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'items must be an array' });
    }

    for (const item of items) {
      if (item.id !== undefined && item.display_order !== undefined) {
        await execute(
          'UPDATE committee_members SET display_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [item.display_order, item.id]
        );
      }
    }

    await logAudit(
      req.user.id,
      req.user.name,
      'REORDER_COMMITTEE_MEMBERS',
      'COMMITTEE',
      null,
      'Reordered executive committee members'
    );
    const members = await query('SELECT * FROM committee_members ORDER BY display_order ASC, id ASC');
    return res.json({ message: 'Committee order updated', members });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reorder committee members' });
  }
});

// PUT /api/committee/:id (Admin Update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM committee_members WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Committee member not found' });
    }

    const { name, role, academic_year, department, photograph_url, short_bio, quote, favorite_book, social_links_json, display_order, status } = req.body;

    await execute(
      `UPDATE committee_members SET
        name = ?, role = ?, academic_year = ?, department = ?, photograph_url = ?, short_bio = ?,
        quote = ?, favorite_book = ?, social_links_json = ?, display_order = ?, status = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name !== undefined ? name : existing.name,
        role !== undefined ? role : existing.role,
        academic_year !== undefined ? academic_year : existing.academic_year,
        department !== undefined ? department : existing.department,
        photograph_url !== undefined ? photograph_url : existing.photograph_url,
        short_bio !== undefined ? short_bio : existing.short_bio,
        quote !== undefined ? quote : existing.quote,
        favorite_book !== undefined ? favorite_book : existing.favorite_book,
        social_links_json !== undefined ? (typeof social_links_json === 'object' ? JSON.stringify(social_links_json) : social_links_json) : existing.social_links_json,
        display_order !== undefined ? display_order : existing.display_order,
        status !== undefined ? status : existing.status,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_COMMITTEE_MEMBER', 'COMMITTEE', id, `Updated committee member "${name || existing.name}"`);
    const updated = await getOne('SELECT * FROM committee_members WHERE id = ?', [id]);
    return res.json({ message: 'Committee member updated', member: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update committee member' });
  }
});

// DELETE /api/committee/:id (Admin Delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT name FROM committee_members WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Committee member not found' });
    }

    await execute('DELETE FROM committee_members WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_COMMITTEE_MEMBER', 'COMMITTEE', id, `Deleted committee member "${existing.name}"`);
    return res.json({ message: 'Committee member deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete committee member' });
  }
});

module.exports = router;
