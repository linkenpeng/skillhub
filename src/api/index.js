// API 基础请求封装

const API_BASE = import.meta.env.DEV ? '/api' : '/api';

// 统一请求处理
async function request(url, options = {}) {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    }
  };

  // 添加认证令牌
  const token = localStorage.getItem('oc_token');
  if (token) {
    defaultOptions.headers.Authorization = `Bearer ${token}`;
  }

  const config = { ...defaultOptions, ...options };
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(API_BASE + url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

// ================ 认证相关 ================
export const auth = {
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: { username, password }
  }),

  register: (username, password, nickname, email) => request('/auth/register', {
    method: 'POST',
    body: { username, password, nickname, email }
  }),

  getMe: () => request('/auth/me', {
    method: 'GET'
  }),

  updateProfile: (data) => request('/auth/profile', {
    method: 'PUT',
    body: data
  }),

  changePassword: (oldPassword, newPassword) => request('/auth/password', {
    method: 'PUT',
    body: { oldPassword, newPassword }
  })
};

// ================ 分类相关 ================
export const categories = {
  list: () => request('/categories', { method: 'GET' }),

  create: (name, description) => request('/categories', {
    method: 'POST',
    body: { name, description }
  }),

  update: (id, name, description) => request(`/categories/${id}`, {
    method: 'PUT',
    body: { name, description }
  }),

  delete: (id) => request(`/categories/${id}`, {
    method: 'DELETE'
  })
};

// ================ 技能相关 ================
export const skills = {
  list: (keyword = null, categoryId = null) => {
    let url = '/skills';
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (categoryId) params.append('categoryId', categoryId);
    if (params.toString()) url += `?${params.toString()}`;
    return request(url, { method: 'GET' });
  },

  top: () => request('/skills/top', { method: 'GET' }),

  detail: (id) => request(`/skills/${id}`, { method: 'GET' }),

  my: () => request('/skills/my', { method: 'GET' }),

  pending: () => request('/skills/pending', { method: 'GET' }),

  create: (formData) => request('/skills', {
    method: 'POST',
    body: formData
  }),

  update: (id, data) => request(`/skills/${id}`, {
    method: 'PUT',
    body: data
  }),

  delete: (id) => request(`/skills/${id}`, {
    method: 'DELETE'
  }),

  review: (id, status, rejectReason = '') => request(`/skills/${id}/review`, {
    method: 'POST',
    body: { status, rejectReason }
  }),

  incrementDownload: (id) => request(`/skills/${id}/download`, {
    method: 'POST'
  }),

  // 收藏
  getMyFavorites: () => request('/skills/favorites/my', { method: 'GET' }),

  checkFavorite: (skillId) => request(`/skills/favorites/check/${skillId}`, { method: 'GET' }),

  toggleFavorite: (skillId) => request(`/skills/favorites/toggle/${skillId}`, {
    method: 'POST'
  })
};

export default { auth, categories, skills };
