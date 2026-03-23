import express from 'express';
import db from '../db.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// 获取所有分类（公开）
router.get('/', async (req, res) => {
  const categories = await db.all('SELECT * FROM categories ORDER BY id');
  res.json({ categories });
});

// 新增分类（管理员）
router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: '分类名称不能为空' });
  }

  const id = Date.now().toString();

  try {
    await db.run(`
      INSERT INTO categories (id, name, description, createdAt)
      VALUES (?, ?, ?, ?)
    `, id, name, description || '', new Date().toISOString());

    res.json({
      success: true,
      message: '添加成功',
      category: { id, name, description }
    });
  } catch (err) {
    res.status(500).json({ error: '添加失败: ' + err.message });
  }
});

// 更新分类（管理员）
router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: '分类名称不能为空' });
  }

  try {
    // 更新分类
    await db.run(`
      UPDATE categories SET name = ?, description = ? WHERE id = ?
    `, name, description || '', id);

    // 更新所有该分类下技能的分类名称
    await db.run(`
      UPDATE skills SET categoryName = ? WHERE categoryId = ?
    `, name, id);

    res.json({ success: true, message: '更新成功' });
  } catch (err) {
    res.status(500).json({ error: '更新失败: ' + err.message });
  }
});

// 删除分类（管理员）
router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  const { id } = req.params;

  // 检查是否有技能使用此分类
  const hasSkills = await db.get('SELECT COUNT(*) as count FROM skills WHERE categoryId = ?', id);
  if (hasSkills.count > 0) {
    return res.status(400).json({ error: '该分类下还有技能，无法删除' });
  }

  try {
    await db.run('DELETE FROM categories WHERE id = ?', id);
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ error: '删除失败: ' + err.message });
  }
});

export default router;
