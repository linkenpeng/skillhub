// API 基础请求封装

const API_BASE = import.meta.env.DEV ? '/api' : '/api';

// 错误消息映射
const ERROR_MESSAGES = {
  400: '请求参数错误',
  401: '未登录或登录已过期',
  403: '没有权限访问',
  404: '请求的资源不存在',
  500: '服务器内部错误',
  502: '后端服务未启动',
  503: '服务暂时不可用',
  'ECONNREFUSED': '无法连接到服务器，请确认后端服务是否已启动',
  'NETWORK_ERROR': '网络连接失败，请检查网络'
};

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

  let response, data;
  try {
    response = await fetch(API_BASE + url, config);
    data = await response.json().catch(() => ({ error: '服务器响应解析失败' }));
  } catch (error) {
    if (error.message.includes('ECONNREFUSED') || error.message.includes('Failed to fetch')) {
      throw new Error(ERROR_MESSAGES['ECONNREFUSED']);
    }
    throw new Error(ERROR_MESSAGES['NETWORK_ERROR'] || error.message);
  }

  if (!response.ok) {
    const errorMsg = data.error || ERROR_MESSAGES[response.status] || `请求失败 (${response.status})`;
    console.error(`API请求失败 [${response.status}] ${API_BASE + url}:`, data);

    // 401错误，清除token并跳转登录
    if (response.status === 401) {
      localStorage.removeItem('oc_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    throw new Error(errorMsg);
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
  list: (keyword = null, categoryId = null, tag = null) => {
    let url = '/skills';
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (categoryId) params.append('categoryId', categoryId);
    if (tag) params.append('tag', tag);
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
  }),

  // 评分
  getRatings: (skillId) => request(`/skills/ratings/${skillId}`, { method: 'GET' }),

  rateSkill: (skillId, rating) => request(`/skills/ratings/${skillId}`, {
    method: 'POST',
    body: { rating }
  }),

  // 作者主页
  getAuthor: (authorId) => request(`/skills/author/${authorId}`, { method: 'GET' })
};

export default { auth, categories, skills };
