import express from 'express';
import db from '../db.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'server/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.zip', '.rar', '.tar', '.gz', '.tgz', '.7z'].includes(ext) ||
        file.originalname.endsWith('.tar.gz')) {
      cb(null, true);
    } else {
      cb(new Error('只允许压缩包文件'));
    }
  }
});

// 获取公开技能列表（已审核）
router.get('/', async (req, res) => {
  const { keyword, categoryId, tag } = req.query;
  let sql = 'SELECT * FROM skills WHERE status = "approved"';
  const params = [];

  if (keyword && keyword.trim()) {
    sql += ' AND (name LIKE ? OR description LIKE ? OR tags LIKE ?)';
    const kw = `%${keyword.trim()}%`;
    params.push(kw, kw, kw);
  }

  if (categoryId) {
    sql += ' AND categoryId = ?';
    params.push(categoryId);
  }

  if (tag && tag.trim()) {
    sql += ' AND tags LIKE ?';
    const tagPattern = `%${tag.trim()}%`;
    params.push(tagPattern);
  }

  sql += ' ORDER BY createdAt DESC';

  const skills = await db.all(sql, params);
  res.json({ skills });
});

// 获取排行榜
router.get('/top', async (req, res) => {
  const skills = await db.all(`
    SELECT * FROM skills WHERE status = 'approved'
    ORDER BY downloadCount DESC LIMIT 5
  `);
  res.json({ skills });
});

// 获取技能详情（公开）
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const skill = await db.get('SELECT * FROM skills WHERE id = ?', id);

  if (!skill) {
    return res.status(404).json({ error: '技能不存在' });
  }

  // 非管理员只能看已审核
  if (skill.status !== 'approved') {
    return res.status(403).json({ error: '技能未公开' });
  }

  res.json({ skill });
});

// 获取我的技能
router.get('/my', authMiddleware, async (req, res) => {
  const skills = await db.all('SELECT * FROM skills WHERE authorId = ? ORDER BY createdAt DESC', req.user.id);
  res.json({ skills });
});

// 获取待审核技能（管理员）
router.get('/pending', authMiddleware, requireAdmin, async (req, res) => {
  const skills = await db.all('SELECT * FROM skills WHERE status = "pending" ORDER BY createdAt DESC');
  res.json({ skills });
});

// 新增技能
router.post('/', authMiddleware, upload.single('zipFile'), async (req, res) => {
  const { name, description, categoryId, categoryName, tags } = req.body;
  const id = Date.now().toString();
  const status = req.user.role === 'admin' ? 'approved' : 'pending';
  const zipFile = req.file ? req.file.filename : req.body.zipFile || null;

  if (!name || !categoryId) {
    return res.status(400).json({ error: '技能名称和分类不能为空' });
  }

  try {
    await db.run(`
      INSERT INTO skills (id, name, description, categoryId, categoryName, authorId, authorName, status, downloadCount, favoriteCount, zipFile, tags, rejectReason, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      id,
      name,
      description || '',
      categoryId,
      categoryName,
      req.user.id,
      req.user.nickname || req.user.username,
      status,
      0,
      0,
      zipFile,
      tags || null,
      null,
      new Date().toISOString(),
      new Date().toISOString()
    );

    const skill = await db.get('SELECT * FROM skills WHERE id = ?', id);
    res.json({
      success: true,
      message: status === 'approved' ? '添加成功' : '添加成功，等待审核',
      skill
    });
  } catch (err) {
    res.status(500).json({ error: '添加失败: ' + err.message });
  }
});

// 更新技能
router.put('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { name, description, categoryId, categoryName, tags } = req.body;

  // 检查权限
  const existing = await db.get('SELECT * FROM skills WHERE id = ?', id);
  if (!existing) {
    return res.status(404).json({ error: '技能不存在' });
  }
  if (existing.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: '无权限修改此技能' });
  }

  try {
    await db.run(`
      UPDATE skills
      SET name = ?, description = ?, categoryId = ?, categoryName = ?, tags = ?, updatedAt = ?
      WHERE id = ?
    `,
      name,
      description || '',
      categoryId,
      categoryName,
      tags || null,
      new Date().toISOString(),
      id
    );

    const skill = await db.get('SELECT * FROM skills WHERE id = ?', id);
    res.json({ success: true, message: '更新成功', skill });
  } catch (err) {
    res.status(500).json({ error: '更新失败: ' + err.message });
  }
});

// 删除技能
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  // 检查权限
  const existing = await db.get('SELECT * FROM skills WHERE id = ?', id);
  if (!existing) {
    return res.status(404).json({ error: '技能不存在' });
  }
  if (existing.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: '无权限删除此技能' });
  }

  try {
    // 从收藏表删除
    await db.run('DELETE FROM favorites WHERE skillId = ?', id);
    // 删除技能
    await db.run('DELETE FROM skills WHERE id = ?', id);
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ error: '删除失败: ' + err.message });
  }
});

// 审核技能（管理员）
router.post('/:id/review', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, rejectReason } = req.body;

  try {
    await db.run(`
      UPDATE skills SET status = ?, rejectReason = ?, updatedAt = ?
      WHERE id = ?
    `, status, rejectReason || '', new Date().toISOString(), id);

    res.json({
      success: true,
      message: status === 'approved' ? '审核通过' : '已拒绝'
    });
  } catch (err) {
    res.status(500).json({ error: '审核失败: ' + err.message });
  }
});

// 增加下载计数
router.post('/:id/download', async (req, res) => {
  const { id } = req.params;
  await db.run('UPDATE skills SET downloadCount = downloadCount + 1 WHERE id = ?', id);
  res.json({ success: true });
});

// ================ 收藏功能 ================

// 获取我的收藏
router.get('/favorites/my', authMiddleware, async (req, res) => {
  const skills = await db.all(`
    SELECT s.* FROM skills s
    INNER JOIN favorites f ON s.id = f.skillId
    WHERE f.userId = ? AND s.status = 'approved'
    ORDER BY f.createdAt DESC
  `, req.user.id);
  res.json({ skills });
});

// 检查是否已收藏
router.get('/favorites/check/:skillId', authMiddleware, async (req, res) => {
  const { skillId } = req.params;
  const fav = await db.get(`
    SELECT * FROM favorites WHERE userId = ? AND skillId = ?
  `, req.user.id, skillId);
  res.json({ isFavorite: !!fav });
});

// 切换收藏状态
router.post('/favorites/toggle/:skillId', authMiddleware, async (req, res) => {
  const { skillId } = req.params;

  const existing = await db.get(`
    SELECT * FROM favorites WHERE userId = ? AND skillId = ?
  `, req.user.id, skillId);

  if (existing) {
    // 取消收藏
    await db.run('DELETE FROM favorites WHERE userId = ? AND skillId = ?', req.user.id, skillId);
    await db.run('UPDATE skills SET favoriteCount = favoriteCount - 1 WHERE id = ?', skillId);
    res.json({ success: true, isFavorite: false, message: '取消收藏成功' });
  } else {
    // 添加收藏
    await db.run(`
      INSERT INTO favorites (userId, skillId, createdAt)
      VALUES (?, ?, ?)
    `, req.user.id, skillId, new Date().toISOString());
    await db.run('UPDATE skills SET favoriteCount = favoriteCount + 1 WHERE id = ?', skillId);
    res.json({ success: true, isFavorite: true, message: '收藏成功' });
  }
});

// ================ 评分功能 ================

// 获取技能评分信息（平均评分 + 用户自己的评分）
router.get('/ratings/:skillId', async (req, res) => {
  const { skillId } = req.params;
  const userId = req.user?.id; // 如果登录了，返回用户自己的评分

  // 获取平均评分和评分人数
  const stats = await db.get(`
    SELECT AVG(rating) as averageRating, COUNT(*) as ratingCount
    FROM ratings WHERE skillId = ?
  `, skillId);

  let userRating = null;
  if (userId) {
    const userRate = await db.get(`
      SELECT rating FROM ratings WHERE userId = ? AND skillId = ?
    `, userId, skillId);
    if (userRate) {
      userRating = userRate.rating;
    }
  }

  res.json({
    averageRating: stats.averageRating ? parseFloat(stats.averageRating.toFixed(1)) : 0,
    ratingCount: stats.ratingCount || 0,
    userRating
  });
});

// 提交/更新评分
router.post('/ratings/:skillId', authMiddleware, async (req, res) => {
  const { skillId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  // 验证评分范围 1-5
  if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
    return res.status(400).json({ error: '评分必须是 1-5 之间的整数' });
  }

  // 检查技能是否存在
  const skill = await db.get('SELECT id FROM skills WHERE id = ?', skillId);
  if (!skill) {
    return res.status(404).json({ error: '技能不存在' });
  }

  try {
    // 检查是否已经评过分
    const existing = await db.get(`
      SELECT * FROM ratings WHERE userId = ? AND skillId = ?
    `, userId, skillId);

    if (existing) {
      // 更新评分
      await db.run(`
        UPDATE ratings SET rating = ?, updatedAt = ?
        WHERE userId = ? AND skillId = ?
      `, rating, new Date().toISOString(), userId, skillId);
    } else {
      // 新增评分
      await db.run(`
        INSERT INTO ratings (userId, skillId, rating, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?)
      `, userId, skillId, rating, new Date().toISOString(), new Date().toISOString());
    }

    // 获取新的平均评分
    const stats = await db.get(`
      SELECT AVG(rating) as averageRating, COUNT(*) as ratingCount
      FROM ratings WHERE skillId = ?
    `, skillId);

    res.json({
      success: true,
      message: '评分成功',
      userRating: rating,
      averageRating: stats.averageRating ? parseFloat(stats.averageRating.toFixed(1)) : 0,
      ratingCount: stats.ratingCount || 0
    });
  } catch (err) {
    res.status(500).json({ error: '评分失败: ' + err.message });
  }
});

// ================ 上传者主页 ================

// 获取作者公开信息和已审核技能列表
router.get('/author/:authorId', async (req, res) => {
  const { authorId } = req.params;

  // 获取作者信息
  const author = await db.get('SELECT id, username, nickname, email, role, createdAt FROM users WHERE id = ?', authorId);

  if (!author) {
    return res.status(404).json({ error: '作者不存在' });
  }

  // 获取作者所有已审核技能
  const skills = await db.all(`
    SELECT * FROM skills WHERE authorId = ? AND status = 'approved' ORDER BY createdAt DESC
  `, authorId);

  // 统计数据
  const totalSkills = skills.length;
  const totalDownloads = skills.reduce((sum, s) => sum + (s.downloadCount || 0), 0);

  res.json({
    author: {
      id: author.id,
      username: author.username,
      nickname: author.nickname,
      email: author.email,
      role: author.role,
      createdAt: author.createdAt
    },
    stats: {
      totalSkills,
      totalDownloads
    },
    skills
  });
});

export default router;
