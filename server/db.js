/**
 * Database - Refactored to support both SQLite and PostgreSQL
 * Choose database via DB_TYPE environment variable:
 * - DB_TYPE=sqlite (default)
 * - DB_TYPE=postgres
 */

// Export the initialized database instance
export { default } from './database/init.js';
