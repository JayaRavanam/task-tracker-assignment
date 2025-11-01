const Database = require('better-sqlite3');

let db;

/**
 * Initialize DB and ensure schema exists
 * @param {string} filePath path to sqlite file
 */
function initDb(filePath) {
  db = new Database(filePath);
  
  db.pragma('foreign_keys = ON');


  const create = `
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT CHECK(priority IN ('Low','Medium','High')) NOT NULL DEFAULT 'Medium',
    due_date TEXT NOT NULL, -- ISO YYYY-MM-DD
    status TEXT CHECK(status IN ('Open','In Progress','Done')) NOT NULL DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  `;
  db.exec(create);
}


function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDb(filePath) first.');
  }
  return db;
}

module.exports = { initDb, getDb };
