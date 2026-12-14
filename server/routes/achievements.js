const express = require('express');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/achievements (Public list of published achievements)
router.get('/', async (req, res) => {
  try {
    const { academic_year, category } = req.query;
    let sql = 'SELECT * FROM achievements WHERE status = "published"';
    const params = [];

    if (academic_year && academic_year !== 'ALL') {
      sql += ' AND academic_year = ?';
      params.push(academic_year);
    }
    if (category && category !== 'ALL') {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY is_featured DESC, academic_year DESC, display_order ASC, id DESC';

    const achievements = await query(sql, params);
    return res.json({ achievements });
  } catch (err) {
    console.error('Error fetching achievements:', err);
    return res.status(500).json({ error: 'Database error fetching achievements' });
  }
});

// GET /api/achievements/admin/all (Admin list of all achievements)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const achievements = await query(
      'SELECT * FROM achievements ORDER BY academic_year DESC, display_order ASC, id DESC'
    );
    return res.json({ achievements });
  } catch (err) {
    console.error('Error fetching admin achievements:', err);
    return res.status(500).json({ error: 'Database error fetching achievements' });
  }
});

// POST /api/achievements (Admin Create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      award_title,
      event_name,
      recipients,
      academic_year,
      achievement_date,
      category,
      description,
      image_url,
      report_pdf_url,
      is_featured,
      status,
      display_order
    } = req.body;

    if (!title || !recipients || !description) {
      return res.status(400).json({
        error: 'Title, recipients, and description are required'
      });
    }

    const targetAcademicYear = academic_year || '2026 - 2027';
    let finalOrder = parseInt(display_order, 10);
    if (!finalOrder || Number.isNaN(finalOrder) || finalOrder <= 0) {
      const maxRow = await getOne(
        'SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM achievements WHERE academic_year = ?',
        [targetAcademicYear]
      );
      finalOrder = (maxRow?.maxOrder || 0) + 1;
    }

    const resDb = await execute(
      `INSERT INTO achievements (
        title, award_title, event_name, recipients, academic_year,
        achievement_date, category, description, image_url, report_pdf_url,
        is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        award_title || 'Winner',
        event_name || '',
        recipients,
        targetAcademicYear,
        achievement_date || '',
        category || 'Debate',
        description,
        image_url || '',
        report_pdf_url || '',
        is_featured ? 1 : 0,
        status || 'published',
        finalOrder
      ]
    );

    await logAudit(
      req.user.id,
      req.user.name,
      'CREATE_ACHIEVEMENT',
      'ACHIEVEMENT',
      resDb.lastID,
      `Created achievement "${title}"`
    );

    const newAchievement = await getOne('SELECT * FROM achievements WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({
      message: 'Achievement created successfully',
      achievement: newAchievement
    });
  } catch (err) {
    console.error('Create achievement error:', err);
    return res.status(500).json({ error: 'Failed to create achievement' });
  }
});

// PUT /api/achievements/:id (Admin Update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM achievements WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Achievement not found' });
    }

    const {
      title,
      award_title,
      event_name,
      recipients,
      academic_year,
      achievement_date,
      category,
      description,
      image_url,
      report_pdf_url,
      is_featured,
      status,
      display_order
    } = req.body;

    await execute(
      `UPDATE achievements SET
        title = ?, award_title = ?, event_name = ?, recipients = ?, academic_year = ?,
        achievement_date = ?, category = ?, description = ?, image_url = ?, report_pdf_url = ?,
        is_featured = ?, status = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        award_title !== undefined ? award_title : existing.award_title,
        event_name !== undefined ? event_name : existing.event_name,
        recipients !== undefined ? recipients : existing.recipients,
        academic_year !== undefined ? academic_year : existing.academic_year,
        achievement_date !== undefined ? achievement_date : existing.achievement_date,
        category !== undefined ? category : existing.category,
        description !== undefined ? description : existing.description,
        image_url !== undefined ? image_url : existing.image_url,
        report_pdf_url !== undefined ? report_pdf_url : existing.report_pdf_url,
        is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
        status !== undefined ? status : existing.status,
        display_order !== undefined ? display_order : existing.display_order,
        id
      ]
    );

    await logAudit(
      req.user.id,
      req.user.name,
      'UPDATE_ACHIEVEMENT',
      'ACHIEVEMENT',
      id,
      `Updated achievement "${title || existing.title}"`
    );

    const updated = await getOne('SELECT * FROM achievements WHERE id = ?', [id]);
    return res.json({
      message: 'Achievement updated successfully',
      achievement: updated
    });
  } catch (err) {
    console.error('Update achievement error:', err);
    return res.status(500).json({ error: 'Failed to update achievement' });
  }
});

// DELETE /api/achievements/:id (Admin Delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT title FROM achievements WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Achievement not found' });
    }

    await execute('DELETE FROM achievements WHERE id = ?', [id]);
    await logAudit(
      req.user.id,
      req.user.name,
      'DELETE_ACHIEVEMENT',
      'ACHIEVEMENT',
      id,
      `Deleted achievement "${existing.title}"`
    );

    return res.json({ message: 'Achievement deleted successfully' });
  } catch (err) {
    console.error('Delete achievement error:', err);
    return res.status(500).json({ error: 'Failed to delete achievement' });
  }
});

module.exports = router;
