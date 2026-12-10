const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { query, getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `${basename}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg|pdf/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and PDF files are allowed.'));
    }
  }
});

// GET /api/media (Admin List media library)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const media = await query('SELECT * FROM media ORDER BY id DESC');
    return res.json({ media });
  } catch (err) {
    return res.status(500).json({ error: 'Database error fetching media' });
  }
});

// POST /api/media/upload (Admin upload image/pdf)
router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { alt_text, album_id } = req.body;
    const url = `/uploads/${req.file.filename}`;

    const resDb = await execute(
      `INSERT INTO media (filename, original_name, file_type, file_size, url, alt_text, album_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.file.filename,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        url,
        alt_text || req.file.originalname,
        album_id ? parseInt(album_id, 10) : null
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPLOAD_MEDIA', 'MEDIA', resDb.lastID, `Uploaded file "${req.file.originalname}"`);
    const newMedia = await getOne('SELECT * FROM media WHERE id = ?', [resDb.lastID]);
    return res.status(201).json({ message: 'File uploaded successfully', media: newMedia });
  } catch (err) {
    console.error('Media upload error:', err);
    return res.status(500).json({ error: err.message || 'File upload failed' });
  }
});

// DELETE /api/media/:id (Admin delete media)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const item = await getOne('SELECT * FROM media WHERE id = ?', [id]);
    if (!item) {
      return res.status(404).json({ error: 'Media file not found' });
    }

    const filePath = path.join(uploadDir, item.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await execute('DELETE FROM media WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_MEDIA', 'MEDIA', id, `Deleted media "${item.filename}"`);
    return res.json({ message: 'Media file deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete media file' });
  }
});

module.exports = router;
