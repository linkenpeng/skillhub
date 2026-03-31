import SQLiteDatabase from './sqlite.js';
import PostgreSQLDatabase from './postgres.js';

// 支持的数据库类型
const DB_TYPES = {
  sqlite: SQLiteDatabase,
  postgres: PostgreSQLDatabase,
  postgresql: PostgreSQLDatabase
};

// 从环境变量获取数据库类型，默认 sqlite
const dbType = (process.env.DB_TYPE || 'sqlite').toLowerCase();

if (!DB_TYPES[dbType]) {
  throw new Error(`Unsupported database type: ${dbType}. Supported types: ${Object.keys(DB_TYPES).join(', ')}`);
}

// 创建数据库实例
const DatabaseClass = DB_TYPES[dbType];
const db = new DatabaseClass();

// 导出数据库实例
export default db;

// 导出类型判断工具
export const isSQLite = () => dbType === 'sqlite';
export const isPostgreSQL = () => ['postgres', 'postgresql'].includes(dbType);
export const getDbType = () => dbType;
