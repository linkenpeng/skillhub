import bcrypt from 'bcryptjs';
import db, { isSQLite, isPostgreSQL } from './index.js';

/**
 * 初始化数据库表结构
 */
const initTables = async () => {
  // 创建用户表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nickname TEXT,
      email TEXT,
      role TEXT DEFAULT 'user',
      createdAt TEXT NOT NULL
    )
  `);

  // 创建分类表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      createdAt TEXT DEFAULT ${isSQLite() ? "CURRENT_TIMESTAMP" : "NOW()"}
    )
  `);

  // 创建技能表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      categoryId TEXT,
      categoryName TEXT,
      authorId TEXT NOT NULL,
      authorName TEXT,
      status TEXT DEFAULT 'pending',
      downloadCount INTEGER DEFAULT 0,
      favoriteCount INTEGER DEFAULT 0,
      zipFile TEXT,
      tags TEXT,
      rejectReason TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  // 创建收藏表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      userId TEXT NOT NULL,
      skillId TEXT NOT NULL,
      createdAt TEXT DEFAULT ${isSQLite() ? "CURRENT_TIMESTAMP" : "NOW()"},
      PRIMARY KEY (userId, skillId)
    )
  `);

  // 创建评分表 - 用户对技能评分 (1-5星)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ratings (
      userId TEXT NOT NULL,
      skillId TEXT NOT NULL,
      rating INTEGER NOT NULL,
      createdAt TEXT DEFAULT ${isSQLite() ? "CURRENT_TIMESTAMP" : "NOW()"},
      updatedAt TEXT DEFAULT ${isSQLite() ? "CURRENT_TIMESTAMP" : "NOW()"},
      PRIMARY KEY (userId, skillId)
    )
  `);

  // 创建标签表 - 独立标签表用于统计和筛选
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      createdAt TEXT DEFAULT ${isSQLite() ? "CURRENT_TIMESTAMP" : "NOW()"}
    )
  `);

  // 创建技能-标签关联表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS skill_tags (
      skillId TEXT NOT NULL,
      tagId TEXT NOT NULL,
      PRIMARY KEY (skillId, tagId)
    )
  `);
};

/**
 * 初始化默认数据
 */
const initDefaultData = async () => {
  // 检查是否已有数据 - 直接尝试获取第一条记录来判断
  const firstUser = await db.get('SELECT id FROM users LIMIT 1');
  
  if (!firstUser) {
    console.log('📝 Initializing default data...');
    const defaultPassword = bcrypt.hashSync('123456', 10);
    const now = new Date().toISOString();

    // 插入默认用户
    await db.run(`
      INSERT INTO users (id, username, password, nickname, email, role, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      '1',
      'admin',
      defaultPassword,
      '管理员',
      'admin@example.com',
      'admin',
      now
    );

    await db.run(`
      INSERT INTO users (id, username, password, nickname, email, role, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      '2',
      'demo',
      defaultPassword,
      '演示用户',
      'demo@example.com',
      'user',
      now
    );

    // 插入默认分类
    const defaultCategories = [
      { id: '1', name: 'AI智能', description: 'AI相关技能' },
      { id: '2', name: '开发工具', description: '开发辅助工具' },
      { id: '3', name: '效率提升', description: '提升工作效率' },
      { id: '4', name: '数据分析', description: '数据处理分析' },
      { id: '5', name: '内容创作', description: '内容生成创作' },
      { id: '6', name: '安全合规', description: '安全检查合规' },
      { id: '7', name: '通讯协作', description: '沟通协作工具' }
    ];

    for (const cat of defaultCategories) {
      await db.run(`
        INSERT INTO categories (id, name, description, createdAt)
        VALUES (?, ?, ?, ?)
      `, cat.id, cat.name, cat.description, now);
    }

    // 插入默认技能
    const defaultSkills = [
      {
        id: '1',
        name: 'openclaw-meituan-process',
        description: '基于OpenClaw框架的美团点评数据获取与处理全流程自动化工具。支持登录操作、点击操作、数据导出、Excel处理等功能。',
        categoryId: '4',
        categoryName: '数据分析',
        authorId: '1',
        authorName: '管理员',
        status: 'approved',
        downloadCount: 238,
        favoriteCount: 45,
        zipFile: 'openclaw-meituan-process.zip',
        tags: '美团,数据抓取,Excel,自动化'
      },
      {
        id: '2',
        name: 'weather',
        description: '获取当前天气和预报，通过 wttr.in 或 Open-Meteo。支持查询任意地点的天气信息。',
        categoryId: '1',
        categoryName: 'AI智能',
        authorId: '1',
        authorName: '管理员',
        status: 'approved',
        downloadCount: 185,
        favoriteCount: 32,
        zipFile: 'weather.zip',
        tags: '天气,预报,查询,工具'
      },
      {
        id: '3',
        name: 'searxng',
        description: '使用本地 SearXNG 实例进行隐私保护的元搜索。搜索网页、图片、新闻，无需外部 API 依赖。',
        categoryId: '2',
        categoryName: '开发工具',
        authorId: '1',
        authorName: '管理员',
        status: 'approved',
        downloadCount: 156,
        favoriteCount: 28,
        zipFile: 'searxng.zip',
        tags: '搜索,隐私,元搜索,开源'
      },
      {
        id: '4',
        name: 'healthcheck',
        description: '主机安全加固和风险容忍度配置。进行安全审计、防火墙/SSH/更新加固、风险评估等。',
        categoryId: '6',
        categoryName: '安全合规',
        authorId: '1',
        authorName: '管理员',
        status: 'approved',
        downloadCount: 134,
        favoriteCount: 25,
        zipFile: 'healthcheck.zip',
        tags: '安全,审计,加固,运维'
      },
      {
        id: '5',
        name: 'feishu-doc',
        description: '飞书文档读写操作技能。支持文档读取、写入、追加内容、创建表格、上传图片等操作。',
        categoryId: '7',
        categoryName: '通讯协作',
        authorId: '2',
        authorName: '演示用户',
        status: 'approved',
        downloadCount: 98,
        favoriteCount: 18,
        zipFile: 'openclaw-meituan-process.zip',
        tags: '飞书,文档,协作,办公'
      },
      {
        id: '6',
        name: 'find-skills',
        description: '帮助用户发现和安装agent技能。当用户询问如何做某事时，帮助寻找可用的技能。',
        categoryId: '3',
        categoryName: '效率提升',
        authorId: '2',
        authorName: '演示用户',
        status: 'pending',
        downloadCount: 0,
        favoriteCount: 0,
        zipFile: 'find-skills.zip',
        tags: '技能搜索,发现,工具'
      }
    ];

    for (const skill of defaultSkills) {
      await db.run(`
        INSERT INTO skills (id, name, description, categoryId, categoryName, authorId, authorName, status, downloadCount, favoriteCount, zipFile, tags, rejectReason, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        skill.id,
        skill.name,
        skill.description,
        skill.categoryId,
        skill.categoryName,
        skill.authorId,
        skill.authorName,
        skill.status,
        skill.downloadCount,
        skill.favoriteCount,
        skill.zipFile,
        skill.tags,
        null,
        now,
        now
      );
    }

    // 添加一些初始评分数据
    const initialRatings = [
      { userId: '1', skillId: '1', rating: 5 },
      { userId: '2', skillId: '1', rating: 4 },
      { userId: '1', skillId: '2', rating: 5 },
      { userId: '2', skillId: '2', rating: 5 },
      { userId: '1', skillId: '3', rating: 4 },
      { userId: '2', skillId: '3', rating: 4 },
      { userId: '1', skillId: '4', rating: 5 },
      { userId: '1', skillId: '5', rating: 4 },
    ];

    for (const r of initialRatings) {
      await db.run(`
        INSERT OR IGNORE INTO ratings (userId, skillId, rating, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?)
      `, r.userId, r.skillId, r.rating, now, now);
    }
  }
};

/**
 * 初始化数据库
 */
const initDatabase = async () => {
  // 连接数据库
  await db.connect();
  
  // 创建表
  await initTables();
  
  // 初始化默认数据
  await initDefaultData();
  
  console.log(`🎉 Database initialized (${isSQLite() ? 'SQLite' : 'PostgreSQL'})`);
};

// 执行初始化
await initDatabase();

export default db;
