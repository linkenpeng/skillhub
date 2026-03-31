/**
 * Database Interface
 * 统一数据库接口，所有数据库实现都必须遵循此接口
 */

export default class DatabaseInterface {
  /**
   * 连接数据库
   */
  async connect() {
    throw new Error('connect() must be implemented');
  }

  /**
   * 关闭数据库连接
   */
  async close() {
    throw new Error('close() must be implemented');
  }

  /**
   * 执行 SQL 查询，返回单个结果
   * @param {string} sql - SQL 语句
   * @param {...any} params - 参数（可以是单个数组或多个参数）
   */
  async get(sql, ...params) {
    throw new Error('get() must be implemented');
  }

  /**
   * 执行 SQL 查询，返回所有结果
   * @param {string} sql - SQL 语句
   * @param {...any} params - 参数（可以是单个数组或多个参数）
   */
  async all(sql, ...params) {
    throw new Error('all() must be implemented');
  }

  /**
   * 执行 SQL 语句（INSERT、UPDATE、DELETE）
   * @param {string} sql - SQL 语句
   * @param {...any} params - 参数（可以是单个数组或多个参数）
   */
  async run(sql, ...params) {
    throw new Error('run() must be implemented');
  }

  /**
   * 执行多个 SQL 语句（建表等）
   * @param {string} sql - SQL 语句
   */
  async exec(sql) {
    throw new Error('exec() must be implemented');
  }

  /**
   * 开始事务
   */
  async beginTransaction() {
    throw new Error('beginTransaction() must be implemented');
  }

  /**
   * 提交事务
   */
  async commit() {
    throw new Error('commit() must be implemented');
  }

  /**
   * 回滚事务
   */
  async rollback() {
    throw new Error('rollback() must be implemented');
  }
}
