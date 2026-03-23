import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { generateToken, authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// 用户注册
router.post('/register', async (req, res) => {
  const { username, password, nickname, email } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: '密码长度至少6位' });
  }

  // 检查用户名是否已存在
  const existing = await db.get('SELECT id FROM users WHERE username = ?', username);
  if (existing) {
    return res.status(400).json({ error: '用户名已存在' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userId = Date.now().toString();

  try {
    await db.run(`
      INSERT INTO users (id, username, password, nickname, email, role, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      userId,
      username,
      hashedPassword,
      nickname || username,
      email || '',
      'user',
      new Date().toISOString()
    );

    res.json({ success: true, message: '注册成功，请登录' });
  } catch (err) {
    res.status(500).json({ error: '注册失败: ' + err.message });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  const user = await db.get('SELECT * FROM users WHERE username = ?', username);
  if (!user) {
    return res.status(400).json({ error: '用户不存在' });
  }

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(400).json({ error: '密码错误' });
  }

  const token = generateToken(user);
  const { password: _, ...userWithoutPassword } = user;

  res.json({
    success: true,
    message: '登录成功',
    token,
    user: userWithoutPassword
  });
});

// 获取当前用户信息
router.get('/me', authMiddleware, async (req, res) => {
  const user = await db.get('SELECT id, username, nickname, email, role, createdAt FROM users WHERE id = ?', req.user.id);
  res.json({ user });
});

// 更新用户信息
router.put('/profile', authMiddleware, async (req, res) => {
  const { nickname, email } = req.body;

  try {
    await db.run(`
      UPDATE users SET nickname = ?, email = ? WHERE id = ?
    `, nickname, email, req.user.id);

    const user = await db.get('SELECT id, username, nickname, email, role, createdAt FROM users WHERE id = ?', req.user.id);
    res.json({ success: true, message: '更新成功', user });
  } catch (err) {
    res.status(500).json({ error: '更新失败: ' + err.message });
  }
});

// 修改密码
router.put('/password', authMiddleware, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (newPassword.length < 6) {
    return res.status(400).json({ error: '新密码长度至少6位' });
  }

  const user = await db.get('SELECT password FROM users WHERE id = ?', req.user.id);
  if (!bcrypt.compareSync(oldPassword, user.password)) {
    return res.status(400).json({ error: '原密码错误' });
  }

  const hashedPassword = bcrypt.hashSync(newPassword, 10);

  try {
    await db.run('UPDATE users SET password = ? WHERE id = ?', hashedPassword, req.user.id);
    res.json({ success: true, message: '密码修改成功' });
  } catch (err) {
    res.status(500).json({ error: '修改失败: ' + err.message });
  }
});

export default router;
