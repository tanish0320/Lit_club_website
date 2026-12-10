const express = require('express');
const { getOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// GET /api/homepage (Public get homepage editable content)
router.get('/', async (req, res) => {
  try {
    const hp = await getOne('SELECT * FROM homepage_content WHERE id = 1');
    if (!hp) {
      return res.status(404).json({ error: 'Homepage content configuration not initialized' });
    }
    return res.json({ homepage: hp });
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching homepage content' });
  }
});

// PUT /api/homepage (Admin update homepage content)
router.put('/', authenticateToken, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM homepage_content WHERE id = 1');
    const {
      hero_overline, hero_title, hero_subtitle, manifesto_quote,
      metrics_json, verbs_json, dispatch_title, dispatch_subtitle, dispatch_text
    } = req.body;

    await execute(
      `UPDATE homepage_content SET
        hero_overline = ?, hero_title = ?, hero_subtitle = ?, manifesto_quote = ?,
        metrics_json = ?, verbs_json = ?, dispatch_title = ?, dispatch_subtitle = ?, dispatch_text = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`,
      [
        hero_overline !== undefined ? hero_overline : existing.hero_overline,
        hero_title !== undefined ? hero_title : existing.hero_title,
        hero_subtitle !== undefined ? hero_subtitle : existing.hero_subtitle,
        manifesto_quote !== undefined ? manifesto_quote : existing.manifesto_quote,
        metrics_json !== undefined ? (typeof metrics_json === 'object' ? JSON.stringify(metrics_json) : metrics_json) : existing.metrics_json,
        verbs_json !== undefined ? (typeof verbs_json === 'object' ? JSON.stringify(verbs_json) : verbs_json) : existing.verbs_json,
        dispatch_title !== undefined ? dispatch_title : existing.dispatch_title,
        dispatch_subtitle !== undefined ? dispatch_subtitle : existing.dispatch_subtitle,
        dispatch_text !== undefined ? dispatch_text : existing.dispatch_text
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_HOMEPAGE', 'HOMEPAGE', 1, 'Updated homepage content');
    const updated = await getOne('SELECT * FROM homepage_content WHERE id = 1');
    return res.json({ message: 'Homepage content updated successfully', homepage: updated });
  } catch (err) {
    console.error('Update homepage error:', err);
    return res.status(500).json({ error: 'Failed to update homepage content' });
  }
});

module.exports = router;
