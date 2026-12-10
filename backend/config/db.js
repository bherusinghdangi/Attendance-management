const {DatabaseSync} = require('node:sqlite');
const {mkdirSync} = require('node:fs');
const {dirname,resolve} = require('node:path');

module.exports = function openDb(filename) {
  if(filename !== ':memory:') mkdirSync(dirname(resolve(filename)), {recursive:true});
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','employee')),
      active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
      token_version INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT, employee_id INTEGER NOT NULL REFERENCES users(id),
      work_date TEXT NOT NULL, check_in TEXT NOT NULL, check_out TEXT, note TEXT NOT NULL DEFAULT '',
      UNIQUE(employee_id,work_date), CHECK(check_out IS NULL OR check_out >= check_in)
    );
    CREATE INDEX IF NOT EXISTS attendance_date ON attendance(work_date);
    DROP INDEX IF EXISTS one_open_shift;
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='department'))
      db.exec("ALTER TABLE users ADD COLUMN department TEXT NOT NULL DEFAULT ''");
    if(!db.prepare('PRAGMA table_info(attendance)').all().some(c=>c.name==='status'))
      db.exec("ALTER TABLE attendance ADD COLUMN status TEXT NOT NULL DEFAULT 'Present' CHECK(status IN ('Present','Absent','Leave'))");
    db.exec('COMMIT');
  } catch(err) {db.exec('ROLLBACK');db.close();throw err;}
  return db;
};
