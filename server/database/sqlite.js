import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import DatabaseInterface from './interface.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '../../');

export default class SQLiteDatabase extends DatabaseInterface {
  constructor() {
    super();
    this.db = null;
    this.dbPath = process.env.SQLITE_DB_PATH || path.join(projectRoot, 'data.db');
  }

  async connect() {
    this.db = await open({
      filename: this.dbPath,
      driver: sqlite3.Database
    });
    console.log(`✅ SQLite connected: ${this.dbPath}`);
  }

  async close() {
    if (this.db) {
      await this.db.close();
      this.db = null;
    }
  }

  async get(sql, ...params) {
    // If first argument is an array, use it as params array
    const args = Array.isArray(params[0]) ? params[0] : params;
    return this.db.get(sql, args);
  }

  async all(sql, ...params) {
    const args = Array.isArray(params[0]) ? params[0] : params;
    return this.db.all(sql, args);
  }

  async run(sql, ...params) {
    const args = Array.isArray(params[0]) ? params[0] : params;
    return this.db.run(sql, args);
  }

  async exec(sql) {
    return this.db.exec(sql);
  }

  async beginTransaction() {
    await this.db.run('BEGIN TRANSACTION');
  }

  async commit() {
    await this.db.run('COMMIT');
  }

  async rollback() {
    await this.db.run('ROLLBACK');
  }
}
