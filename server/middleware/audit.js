const { execute } = require('../db');

const logAudit = async (userId, userName, action, entityType, entityId, details) => {
  try {
    const detailsStr = typeof details === 'object' ? JSON.stringify(details) : String(details || '');
    await execute(
      'INSERT INTO audit_logs (user_id, user_name, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [userId || null, userName || 'System', action, entityType, entityId || null, detailsStr]
    );
  } catch (err) {
    console.error('Audit log write error:', err);
  }
};

module.exports = {
  logAudit
};
