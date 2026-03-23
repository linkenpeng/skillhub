import { createStore } from 'vuex'

const defaultCategories = [
  { id: '1', name: 'AI智能', description: 'AI相关技能' },
  { id: '2', name: '开发工具', description: '开发辅助工具' },
  { id: '3', name: '效率提升', description: '提升工作效率' },
  { id: '4', name: '数据分析', description: '数据处理分析' },
  { id: '5', name: '内容创作', description: '内容生成创作' },
  { id: '6', name: '安全合规', description: '安全检查合规' },
  { id: '7', name: '通讯协作', description: '沟通协作工具' }
]

const defaultUsers = [
  {
    id: '1',
    username: 'admin',
    password: '123456',
    role: 'admin',
    nickname: '管理员',
    email: 'admin@example.com',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    username: 'demo',
    password: '123456',
    role: 'user',
    nickname: '演示用户',
    email: 'demo@example.com',
    createdAt: new Date().toISOString()
  }
]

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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    zipFile: 'feishu-doc.zip',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// 从localStorage加载数据
const loadFromStorage = (key, defaultValue) => {
  const saved = localStorage.getItem(key)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch (e) {
      return defaultValue
    }
  }
  // 第一次加载，初始化
  localStorage.setItem(key, JSON.stringify(defaultValue))
  return defaultValue
}

export default createStore({
  state: {
    users: loadFromStorage('oc_users', defaultUsers),
    categories: loadFromStorage('oc_categories', defaultCategories),
    skills: loadFromStorage('oc_skills', defaultSkills),
    currentUser: JSON.parse(localStorage.getItem('oc_current_user') || 'null'),
    favorites: loadFromStorage('oc_favorites', {}),
    theme: loadFromStorage('oc_theme', 'light') // light | dark
  },

  getters: {
    isLoggedIn: state => !!state.currentUser,
    isAdmin: state => state.currentUser && state.currentUser.role === 'admin',
    currentUser: state => state.currentUser,
    currentTheme: state => state.theme,
    isDarkMode: state => state.theme === 'dark',

    approvedSkills: state => {
      if (state.currentUser && state.currentUser.role === 'admin') {
        return state.skills
      }
      return state.skills.filter(s => s.status === 'approved')
    },

    getSkillsByCategory: state => categoryId => {
      return state.skills.filter(s => s.categoryId === categoryId)
    },

    searchSkills: state => (keyword, categoryId = null) => {
      let skills = state.currentUser && state.currentUser.role === 'admin'
        ? state.skills
        : state.skills.filter(s => s.status === 'approved')

      if (keyword && keyword.trim()) {
        const kw = keyword.toLowerCase()
        skills = skills.filter(s =>
          s.name.toLowerCase().includes(kw) ||
          s.description.toLowerCase().includes(kw) ||
          s.categoryName.toLowerCase().includes(kw)
        )
      }

      if (categoryId) {
        skills = skills.filter(s => s.categoryId === categoryId)
      }

      return skills
    },

    topRanked: state => {
      return [...state.skills]
        .filter(s => s.status === 'approved')
        .sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0))
        .slice(0, 5)
    },

    mySkills: state => {
      if (!state.currentUser) return []
      return state.skills.filter(s => s.authorId === state.currentUser.id)
    },

    myFavorites: state => {
      if (!state.currentUser) return []
      const favIds = state.favorites[state.currentUser.id] || []
      return state.skills.filter(s => favIds.includes(s.id) && s.status === 'approved')
    },

    isFavorite: state => skillId => {
      if (!state.currentUser) return false
      const favIds = state.favorites[state.currentUser.id] || []
      return favIds.includes(skillId)
    },

    pendingSkills: state => {
      return state.skills.filter(s => s.status === 'pending')
    },

    getCategoryName: state => categoryId => {
      const cat = state.categories.find(c => c.id === categoryId)
      return cat ? cat.name : ''
    }
  },

  mutations: {
    SET_CURRENT_USER(state, user) {
      state.currentUser = user
      localStorage.setItem('oc_current_user', JSON.stringify(user))
    },

    CLEAR_CURRENT_USER(state) {
      state.currentUser = null
      localStorage.removeItem('oc_current_user')
    },

    ADD_USER(state, user) {
      state.users.push(user)
      this.commit('SAVE_TO_STORAGE', 'oc_users')
    },

    UPDATE_USER(state, { id, data }) {
      const index = state.users.findIndex(u => u.id === id)
      if (index !== -1) {
        state.users[index] = { ...state.users[index], ...data }
        if (state.currentUser && state.currentUser.id === id) {
          state.currentUser = { ...state.currentUser, ...data }
          localStorage.setItem('oc_current', JSON.stringify(state.currentUser))
        }
        this.commit('SAVE_TO_STORAGE', 'oc_users')
      }
    },

    ADD_SKILL(state, skill) {
      state.skills.push(skill)
      this.commit('SAVE_TO_STORAGE', 'oc_skills')
    },

    UPDATE_SKILL(state, { id, data }) {
      const index = state.skills.findIndex(s => s.id === id)
      if (index !== -1) {
        state.skills[index] = { ...state.skills[index], ...data, updatedAt: new Date().toISOString() }
        this.commit('SAVE_TO_STORAGE', 'oc_skills')
      }
    },

    DELETE_SKILL(state, id) {
      state.skills = state.skills.filter(s => s.id !== id)
      // 从收藏中移除
      for (let userId in state.favorites) {
        state.favorites[userId] = state.favorites[userId].filter(fid => fid !== id)
      }
      this.commit('SAVE_TO_STORAGE', 'oc_skills')
      this.commit('SAVE_TO_STORAGE', 'oc_favorites')
    },

    ADD_CATEGORY(state, category) {
      state.categories.push(category)
      this.commit('SAVE_TO_STORAGE', 'oc_categories')
    },

    UPDATE_CATEGORY(state, { id, data }) {
      const index = state.categories.findIndex(c => c.id === id)
      if (index !== -1) {
        state.categories[index] = { ...state.categories[index], ...data }
        // 更新技能中的分类名称
        state.skills.forEach(skill => {
          if (skill.categoryId === id) {
            skill.categoryName = data.name || state.categories[index].name
          }
        })
        this.commit('SAVE_TO_STORAGE', 'oc_categories')
        this.commit('SAVE_TO_STORAGE', 'oc_skills')
      }
    },

    DELETE_CATEGORY(state, id) {
      state.categories = state.categories.filter(c => c.id !== id)
      this.commit('SAVE_TO_STORAGE', 'oc_categories')
    },

    TOGGLE_FAVORITE(state, { userId, skillId }) {
      if (!state.favorites[userId]) {
        state.favorites[userId] = []
      }
      const index = state.favorites[userId].indexOf(skillId)
      if (index > -1) {
        state.favorites[userId].splice(index, 1)
        // 减少收藏计数
        const skill = state.skills.find(s => s.id === skillId)
        if (skill && skill.favoriteCount > 0) {
          skill.favoriteCount--
        }
      } else {
        state.favorites[userId].push(skillId)
        // 增加收藏计数
        const skill = state.skills.find(s => s.id === skillId)
        if (skill) {
          skill.favoriteCount = (skill.favoriteCount || 0) + 1
        }
      }
      this.commit('SAVE_TO_STORAGE', 'oc_favorites')
      this.commit('SAVE_TO_STORAGE', 'oc_skills')
    },

    SAVE_TO_STORAGE(state, key) {
      localStorage.setItem(key, JSON.stringify(state[key.split('_')[1]]))
    },

    SET_THEME(state, theme) {
      state.theme = theme
      localStorage.setItem('oc_theme', JSON.stringify(theme))
      // 同步到 html class
      if (theme === 'dark') {
        document.documentElement.classList.add('dark-mode')
      } else {
        document.documentElement.classList.remove('dark-mode')
      }
    }
  },

  actions: {
    login({ commit, state }, { username, password }) {
      const user = state.users.find(u => u.username === username)
      if (!user) {
        return { success: false, message: '用户不存在' }
      }
      if (user.password !== password) {
        return { success: false, message: '密码错误' }
      }
      commit('SET_CURRENT_USER', user)
      return { success: true, message: '登录成功', user }
    },

    logout({ commit }) {
      commit('CLEAR_CURRENT_USER')
      return { success: true }
    },

    register({ commit }, { username, password, nickname, email }) {
      const existing = state.users.find(u => u.username === username)
      if (existing) {
        return { success: false, message: '用户名已存在' }
      }
      const user = {
        id: Date.now().toString(),
        username,
        password,
        nickname,
        email: email || '',
        role: 'user',
        createdAt: new Date().toISOString()
      }
      commit('ADD_USER', user)
      return { success: true, message: '注册成功，请登录' }
    },

    updateProfile({ commit, state }, data) {
      if (!state.currentUser) {
        return { success: false, message: '请先登录' }
      }
      commit('UPDATE_USER', { id: state.currentUser.id, data })
      commit('SET_CURRENT_USER', { ...state.currentUser, ...data })
      return { success: true, message: '更新成功' }
    },

    changePassword({ commit, state }, { oldPassword, newPassword }) {
      if (!state.currentUser) {
        return { success: false, message: '请先登录' }
      }
      if (state.currentUser.password !== oldPassword) {
        return { success: false, message: '原密码错误' }
      }
      if (newPassword.length < 6) {
        return { success: false, message: '新密码长度至少6位' }
      }
      commit('UPDATE_USER', { id: state.currentUser.id, data: { password: newPassword } })
      commit('SET_CURRENT_USER', { ...state.currentUser, password: newPassword })
      return { success: true, message: '密码修改成功' }
    },

    addSkill({ commit, state }, data) {
      if (!state.currentUser) {
        return { success: false, message: '请先登录' }
      }
      const category = state.categories.find(c => c.id === data.categoryId)
      const skill = {
        id: Date.now().toString(),
        ...data,
        categoryName: category ? category.name : '',
        authorId: state.currentUser.id,
        authorName: state.currentUser.nickname || state.currentUser.username,
        status: state.currentUser.role === 'admin' ? 'approved' : 'pending',
        downloadCount: 0,
        favoriteCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      commit('ADD_SKILL', skill)
      return { success: true, message: data.status === 'approved' ? '添加成功' : '添加成功，等待审核', skill }
    },

    updateSkill({ commit, state }, { id, data }) {
      const skill = state.skills.find(s => s.id === id)
      if (!skill) {
        return { success: false, message: '技能不存在' }
      }
      if (skill.authorId !== state.currentUser.id && state.currentUser.role !== 'admin') {
        return { success: false, message: '无权限修改此技能' }
      }
      if (data.categoryId && data.categoryId !== skill.categoryId) {
        const category = state.categories.find(c => c.id === data.categoryId)
        if (category) {
          data.categoryName = category.name
        }
      }
      commit('UPDATE_SKILL', { id, data })
      return { success: true, message: '更新成功' }
    },

    deleteSkill({ commit, state }, id) {
      const skill = state.skills.find(s => s.id === id)
      if (!skill) {
        return { success: false, message: '技能不存在' }
      }
      if (skill.authorId !== state.currentUser.id && state.currentUser.role !== 'admin') {
        return { success: false, message: '无权限删除此技能' }
      }
      commit('DELETE_SKILL', id)
      return { success: true, message: '删除成功' }
    },

    reviewSkill({ commit, state }, { id, status, rejectReason = '' }) {
      if (state.currentUser.role !== 'admin') {
        return { success: false, message: '需要管理员权限' }
      }
      commit('UPDATE_SKILL', { id, data: { status, rejectReason } })
      return { success: true, message: status === 'approved' ? '审核通过' : '已拒绝' }
    },

    toggleFavorite({ commit, state }, skillId) {
      if (!state.currentUser) {
        return { success: false, message: '请先登录' }
      }
      commit('TOGGLE_FAVORITE', { userId: state.currentUser.id, skillId })
      const isFav = (state.favorites[state.currentUser.id] || []).includes(skillId)
      return { success: true, isFavorite: isFav, message: isFav ? '收藏成功' : '取消收藏成功' }
    },

    addCategory({ commit, state }, { name, description }) {
      if (state.currentUser.role !== 'admin') {
        return { success: false, message: '需要管理员权限' }
      }
      const category = {
        id: Date.now().toString(),
        name,
        description: description || ''
      }
      commit('ADD_CATEGORY', category)
      return { success: true, message: '添加成功', category }
    },

    updateCategory({ commit, state }, { id, name, description }) {
      if (state.currentUser.role !== 'admin') {
        return { success: false, message: '需要管理员权限' }
      }
      commit('UPDATE_CATEGORY', { id, data: { name, description } })
      return { success: true, message: '更新成功' }
    },

    deleteCategory({ state, commit }, id) {
      if (state.currentUser.role !== 'admin') {
        return { success: false, message: '需要管理员权限' }
      }
      const hasSkills = state.skills.some(s => s.categoryId === id)
      if (hasSkills) {
        return { success: false, message: '该分类下还有技能，无法删除' }
      }
      commit('DELETE_CATEGORY', id)
      return { success: true, message: '删除成功' }
    },

    toggleTheme({ state, commit }) {
      const newTheme = state.theme === 'light' ? 'dark' : 'light'
      commit('SET_THEME', newTheme)
      return { success: true, theme: newTheme }
    }
  }
})
