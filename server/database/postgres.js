import { Pool } from 'pg';
import DatabaseInterface from './interface.js';

export default class PostgreSQLDatabase extends DatabaseInterface {
  constructor() {
    super();
    this.pool = null;
    this.client = null;
    this.connectionString = process.env.DATABASE_URL || 
      `postgresql://${process.env.PG_USER || 'postgres'}:${process.env.PG_PASSWORD || 'postgres'}@${process.env.PG_HOST || 'localhost'}:${process.env.PG_PORT || '5432'}/${process.env.PG_DATABASE || 'skillhub'}`;
  }

  async connect() {
    this.pool = new Pool({
      connectionString: this.connectionString,
      ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false
    });
    
    // Test connection
    this.client = await this.pool.connect();
    console.log(`✅ PostgreSQL connected: ${this.connectionString.replace(/:[^:]*@/, ':****@')}`);
  }

  async close() {
    if (this.client) {
      this.client.release();
    }
    if (this.pool) {
      await this.pool.end();
    }
    this.pool = null;
    this.client = null;
  }

  async get(sql, ...params) {
    const args = Array.isArray(params[0]) ? params[0] : params;
    const result = await this.pool.query(sql, args);
    return result.rows[0];
  }

  async all(sql, ...params) {
    const args = Array.isArray(params[0]) ? params[0] : params;
    const result = await this.pool.query(sql, args);
    return result.rows;
  }

  async run(sql, ...params) {
    const args = Array.isArray(params[0]) ? params[0] : params;
    const result = await this.pool.query(sql, args);
    return result;
  }

  async exec(sql) {
    await this.pool.query(sql);
  }

  async beginTransaction() {
    await this.pool.query('BEGIN');
  }

  async commit() {
    await this.pool.query('COMMIT');
  }

  async rollback() {
    await this.pool.query('ROLLBACK');
  }
}
