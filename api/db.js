const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    company TEXT DEFAULT '',
    contact TEXT NOT NULL,
    message TEXT DEFAULT '',
    files TEXT DEFAULT '[]',
    created_at TEXT NOT NULL
  )
`);

module.exports = db;
