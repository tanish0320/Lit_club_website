const express = require('express');
const slugify = require('slugify');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/literary-wall (Public published pieces)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = 'SELECT * FROM literary_pieces WHERE status = "published"';
    const params = [];

    if (category && category !== 'ALL') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR author LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY is_featured DESC, id DESC';
    const pieces = await query(sql, params);
    return res.json({ pieces });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching literary pieces' });
  }
});

// GET /api/literary-wall/admin/all (Admin list)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const pieces = await query('SELECT * FROM literary_pieces ORDER BY id DESC');
    return res.json({ pieces });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching admin literary pieces' });
  }
});

// POST /api/literary-wall/submit (Public student submission)
router.post('/submit', async (req, res) => {
  try {
    const { title, author, author_dept, category, content } = req.body;
    if (!title || !author || !category || !content) {
      return res.status(400).json({ error: 'Title, author, category, and content are required' });
    }

    let slug = slugify(title, { lower: true, strict: true });
    const exists = await getOne('SELECT id FROM literary_pieces WHERE slug = ?', [slug]);
    if (exists) slug = `${slug}-${Date.now()}`;

    const excerpt = content.slice(0, 150) + (content.length > 150 ? '...' : '');
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();

    const resDb = await execute(
      `INSERT INTO literary_pieces (
        title, slug, author, author_dept, category, content, excerpt, publication_date, is_featured, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'published')`,
      [title, slug, author, author_dept || 'NHCE Student', category, content, excerpt, dateStr]
    );

    return res.status(201).json({ message: 'Submission pinned to Literary Wall!', pieceId: resDb.lastID });
  } catch (err) {
    console.error('Error in student submission:', err);
    return res.status(500).json({ error: 'Failed to submit piece to Literary Wall' });
  }
});

// POST /api/literary-wall/:id/applaud (Public applause increment)
router.post('/:id/applaud', async (req, res) => {
  try {
    const { id } = req.params;
    await execute('UPDATE literary_pieces SET applause_count = applause_count + 1 WHERE id = ?', [id]);
    const piece = await getOne('SELECT applause_count FROM literary_pieces WHERE id = ?', [id]);
    return res.json({ applause_count: piece ? piece.applause_count : 0 });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to record applause' });
  }
});

// POST /api/literary-wall (Admin Create)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, author, author_dept, category, content, excerpt, cover_image_url, publication_date, is_featured, status } = req.body;
    if (!title || !author || !category || !content) {
      return res.status(400).json({ error: 'Title, author, category, and content are required' });
    }

    let slug = slugify(title, { lower: true, strict: true });
    const exists = await getOne('SELECT id FROM literary_pieces WHERE slug = ?', [slug]);
    if (exists) slug = `${slug}-${Date.now()}`;

    const dateStr = publication_date || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
    const ex = excerpt || (content.slice(0, 150) + (content.length > 150 ? '...' : ''));

    const resDb = await execute(
      `INSERT INTO literary_pieces (
        title, slug, author, author_dept, category, content, excerpt, cover_image_url, publication_date, is_featured, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, author, author_dept || '', category, content, ex, cover_image_url || '', dateStr, is_featured ? 1 : 0, status || 'published']
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_LITERARY_PIECE', 'LITERARY_WALL', resDb.lastID, `Created literary piece "${title}"`);
    const newPiece = await getOne('SELECT * FROM literary_pieces WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'Literary piece created', piece: newPiece });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create literary piece' });
  }
});

// PUT /api/literary-wall/:id (Admin Update)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM literary_pieces WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Literary piece not found' });
    }

    const { title, author, author_dept, category, content, excerpt, cover_image_url, publication_date, is_featured, status } = req.body;

    await execute(
      `UPDATE literary_pieces SET
        title = ?, author = ?, author_dept = ?, category = ?, content = ?, excerpt = ?,
        cover_image_url = ?, publication_date = ?, is_featured = ?, status = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existing.title,
        author !== undefined ? author : existing.author,
        author_dept !== undefined ? author_dept : existing.author_dept,
        category !== undefined ? category : existing.category,
        content !== undefined ? content : existing.content,
        excerpt !== undefined ? excerpt : existing.excerpt,
        cover_image_url !== undefined ? cover_image_url : existing.cover_image_url,
        publication_date !== undefined ? publication_date : existing.publication_date,
        is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
        status !== undefined ? status : existing.status,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_LITERARY_PIECE', 'LITERARY_WALL', id, `Updated literary piece "${title || existing.title}"`);
    const updated = await getOne('SELECT * FROM literary_pieces WHERE id = ?', [id]);
    return res.json({ message: 'Literary piece updated', piece: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update literary piece' });
  }
});

// DELETE /api/literary-wall/:id (Admin Delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const piece = await getOne('SELECT title FROM literary_pieces WHERE id = ?', [id]);
    if (!piece) {
      return res.status(404).json({ error: 'Literary piece not found' });
    }

    await execute('DELETE FROM literary_pieces WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_LITERARY_PIECE', 'LITERARY_WALL', id, `Deleted literary piece "${piece.title}"`);
    return res.json({ message: 'Literary piece deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete literary piece' });
  }
});

module.exports = router;
