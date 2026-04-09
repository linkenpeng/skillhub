import { createStore } from 'vuex'
import { auth, categories, skills } from '../api/index.js'

export default createStore({
  state: {
    // 用户信息
    users: [], // 不再需要本地存储用户，从后端获取
    currentUser: JSON.parse(localStorage.getItem('oc_current_user') || 'null'),
    token: localStorage.getItem('oc_token') || null,

    // 分类和技能
    categories: [],
    skills: [],

    // 主题
    theme: JSON.parse(localStorage.getItem('oc_theme') || '"light"'), // light | dark

    // 收藏缓存
    favorites: []
  },

  getters: {
    isLoggedIn: state => !!state.token && !!state.currentUser,
    isAdmin: state => state.currentUser && state.currentUser.role === 'admin',
    currentUser: state => state.currentUser,
    currentTheme: state => state.theme,
    isDarkMode: state => state.theme === 'dark',

    approvedSkills: state => {
      return state.skills.filter(s => s.status === 'approved')
    },

    getSkillsByCategory: state => categoryId => {
      return state.skills.filter(s => s.categoryId === categoryId)
    },

    searchSkills: state => (keyword, categoryId = null) => {
      let skills = state.skills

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
      return state.favorites.filter(s => s.status === 'approved')
    },

    isFavorite: state => skillId => {
      return state.favorites.some(s => s.id === skillId)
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
    SET_TOKEN(state, { token, user }) {
      state.token = token
      state.currentUser = user
      if (token) {
        localStorage.setItem('oc_token', token)
        localStorage.setItem('oc_current_user', JSON.stringify(user))
      } else {
        localStorage.removeItem('oc_token')
        localStorage.removeItem('oc_current_user')
      }
    },

    CLEAR_AUTH(state) {
      state.token = null
      state.currentUser = null
      state.skills = []
      state.favorites = []
      localStorage.removeItem('oc_token')
      localStorage.removeItem('oc_current_user')
    },

    SET_CURRENT_USER(state, user) {
      state.currentUser = user
      localStorage.setItem('oc_current_user', JSON.stringify(user))
    },

    SET_CATEGORIES(state, data) {
      state.categories = data
    },

    SET_SKILLS(state, data) {
      state.skills = data
    },

    ADD_SKILL(state, skill) {
      state.skills.push(skill)
    },

    UPDATE_SKILL(state, updatedSkill) {
      const index = state.skills.findIndex(s => s.id === updatedSkill.id)
      if (index !== -1) {
        state.skills[index] = updatedSkill
      }
    },

    REMOVE_SKILL(state, id) {
      state.skills = state.skills.filter(s => s.id !== id)
      state.favorites = state.favorites.filter(s => s.id !== id)
    },

    ADD_CATEGORY(state, category) {
      state.categories.push(category)
    },

    UPDATE_CATEGORY(state, updatedCat) {
      const index = state.categories.findIndex(c => c.id === updatedCat.id)
      if (index !== -1) {
        state.categories[index] = updatedCat
      }
    },

    REMOVE_CATEGORY(state, id) {
      state.categories = state.categories.filter(c => c.id !== id)
    },

    SET_FAVORITES(state, skills) {
      state.favorites = skills
    },

    TOGGLE_FAVORITE(state, { skillId, isFavorite, skill }) {
      if (isFavorite) {
        // 添加到收藏
        if (!state.favorites.find(s => s.id === skillId)) {
          state.favorites.push(skill)
        }
        // 更新计数
        const skillInList = state.skills.find(s => s.id === skillId)
        if (skillInList) {
          skillInList.favoriteCount = (skillInList.favoriteCount || 0) + 1
        }
      } else {
        // 移除收藏
        state.favorites = state.favorites.filter(s => s.id !== skillId)
        // 更新计数
        const skillInList = state.skills.find(s => s.id === skillId)
        if (skillInList && skillInList.favoriteCount > 0) {
          skillInList.favoriteCount--
        }
      }
    },

    INCREMENT_DOWNLOAD(state, id) {
      const skill = state.skills.find(s => s.id === id)
      if (skill) {
        skill.downloadCount = (skill.downloadCount || 0) + 1
      }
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
    // ========== 认证 ==========
    async login({ commit }, { username, password }) {
      try {
        const res = await auth.login(username, password)
        if (res.success) {
          commit('SET_TOKEN', { token: res.token, user: res.user })
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async logout({ commit }) {
      commit('CLEAR_AUTH')
      return { success: true }
    },

    async register(_, { username, password, nickname, email }) {
      try {
        return await auth.register(username, password, nickname, email)
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async fetchCurrentUser({ commit }) {
      try {
        const res = await auth.getMe()
        commit('SET_CURRENT_USER', res.user)
        return res
      } catch (e) {
        commit('CLEAR_AUTH')
        return { success: false, error: e.message }
      }
    },

    async updateProfile({ commit }, data) {
      try {
        const res = await auth.updateProfile(data)
        if (res.success) {
          commit('SET_CURRENT_USER', res.user)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async changePassword(_, { oldPassword, newPassword }) {
      try {
        return await auth.changePassword(oldPassword, newPassword)
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    // ========== 分类 ==========
    async fetchCategories({ commit }) {
      try {
        const res = await categories.list()
        commit('SET_CATEGORIES', res.categories)
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async createCategory({ commit }, { name, description }) {
      try {
        const res = await categories.create(name, description)
        if (res.success) {
          commit('ADD_CATEGORY', res.category)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async updateCategory({ commit }, { id, name, description }) {
      try {
        const res = await categories.update(id, name, description)
        if (res.success) {
          // 更新本地数据需要重新拉取，或者直接更新
          commit('UPDATE_CATEGORY', { id, name, description })
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async deleteCategory({ commit }, id) {
      try {
        const res = await categories.delete(id)
        if (res.success) {
          commit('REMOVE_CATEGORY', id)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    // ========== 技能 ==========
    async fetchSkills({ commit }, { keyword = null, categoryId = null, tag = null } = {}) {
      try {
        const res = await skills.list(keyword, categoryId, tag)
        commit('SET_SKILLS', res.skills)
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async fetchMySkills({ state }) {
      // API already filters by current user
      try {
        const res = await skills.my()
        state.skills = res.skills
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async fetchPendingSkills({ state }) {
      try {
        const res = await skills.pending()
        state.skills = res.skills
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async fetchTopRanked() {
      // already loaded in normal list
      try {
        const res = await skills.top()
        return { skills: res.skills }
      } catch (e) {
        return { skills: [] }
      }
    },

    async createSkill({ commit }, formData) {
      try {
        const res = await skills.create(formData)
        if (res.success) {
          commit('ADD_SKILL', res.skill)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async updateSkill({ commit }, { id, data }) {
      try {
        const res = await skills.update(id, data)
        if (res.success) {
          commit('UPDATE_SKILL', res.skill)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async deleteSkill({ commit }, id) {
      try {
        const res = await skills.delete(id)
        if (res.success) {
          commit('REMOVE_SKILL', id)
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async reviewSkill({ commit }, { id, status, rejectReason }) {
      try {
        const res = await skills.review(id, status, rejectReason)
        // 刷新技能列表
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async recordDownload({ commit }, id) {
      try {
        await skills.incrementDownload(id)
        commit('INCREMENT_DOWNLOAD', id)
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    // ========== 收藏 ==========
    async fetchMyFavorites({ commit }) {
      try {
        const res = await skills.getMyFavorites()
        commit('SET_FAVORITES', res.skills)
        return { success: true }
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    async toggleFavorite({ commit, state }, skillId) {
      try {
        const res = await skills.toggleFavorite(skillId)
        // 获取完整技能信息添加到收藏
        if (res.isFavorite) {
          const skill = state.skills.find(s => s.id === skillId)
          commit('TOGGLE_FAVORITE', { skillId, isFavorite: true, skill })
        } else {
          commit('TOGGLE_FAVORITE', { skillId, isFavorite: false })
        }
        return res
      } catch (e) {
        return { success: false, message: e.message }
      }
    },

    // ========== 主题 ==========
    toggleTheme({ state, commit }) {
      const newTheme = state.theme === 'light' ? 'dark' : 'light'
      commit('SET_THEME', newTheme)
      return { success: true, theme: newTheme }
    }
  }
})
