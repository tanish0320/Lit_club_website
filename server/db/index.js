const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const dbDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'app.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Promisified query helpers
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const execute = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const initSchema = async () => {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  
  // Split statements by semicolon
  const statements = schemaSql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const statement of statements) {
    await execute(statement);
  }

  // Ensure report_pdf_url exists on achievements table for existing databases
  const achCols = await query('PRAGMA table_info(achievements)');
  if (achCols.length > 0 && !achCols.some((c) => c.name === 'report_pdf_url')) {
    await execute('ALTER TABLE achievements ADD COLUMN report_pdf_url TEXT');
  }

  // Ensure player_usn exists on word_games table for existing databases
  const wgCols = await query('PRAGMA table_info(word_games)');
  if (wgCols.length > 0 && !wgCols.some((c) => c.name === 'player_usn')) {
    await execute('ALTER TABLE word_games ADD COLUMN player_usn TEXT');
  }

  console.log('Database schema initialized.');
};

module.exports = {
  db,
  query,
  getOne,
  execute,
  initSchema
};
