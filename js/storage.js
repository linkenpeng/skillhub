/**
 * Storage Module - 本地存储模块
 * 使用 localStorage 存储所有数据
 */

const Storage = {
    // 存储键名常量
    KEYS: {
        USERS: 'oc_users',
        CURRENT_USER: 'oc_current_user',
        SKILLS: 'oc_skills',
        CATEGORIES: 'oc_categories',
        FAVORITES: 'oc_favorites'
    },

    /**
     * 初始化数据 - 如果没有数据则创建默认数据
     */
    init: function() {
        // 初始化分类
        if (!this.get(this.KEYS.CATEGORIES)) {
            const defaultCategories = [
                { id: this.generateId(), name: 'AI智能', description: 'AI相关技能' },
                { id: this.generateId(), name: '开发工具', description: '开发辅助工具' },
                { id: this.generateId(), name: '效率提升', description: '提升工作效率' },
                { id: this.generateId(), name: '数据分析', description: '数据处理分析' },
                { id: this.generateId(), name: '内容创作', description: '内容生成创作' },
                { id: this.generateId(), name: '安全合规', description: '安全检查合规' },
                { id: this.generateId(), name: '通讯协作', description: '沟通协作工具' }
            ];
            this.set(this.KEYS.CATEGORIES, defaultCategories);
            console.log('默认分类数据已初始化');
        }

        // 初始化用户 - 创建默认管理员和演示用户
        if (!this.get(this.KEYS.USERS)) {
            const defaultUsers = [
                {
                    id: this.generateId(),
                    username: 'admin',
                    password: '123456',
                    role: 'admin',
                    nickname: '管理员',
                    email: 'admin@example.com',
                    createdAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    username: 'demo',
                    password: '123456',
                    role: 'user',
                    nickname: '演示用户',
                    email: 'demo@example.com',
                    createdAt: new Date().toISOString()
                }
            ];
            this.set(this.KEYS.USERS, defaultUsers);
            console.log('默认用户数据已初始化');
        }

        // 初始化技能 - 添加一些演示数据
        if (!this.get(this.KEYS.SKILLS)) {
            const categories = this.getCategories();
            const defaultUsers = this.get(this.KEYS.USERS);
            const adminId = defaultUsers.find(u => u.role === 'admin').id;

            const demoSkills = [
                {
                    id: this.generateId(),
                    name: 'openclaw-meituan-process',
                    description: '基于OpenClaw框架的美团点评数据获取与处理全流程自动化工具。支持登录操作、点击操作、数据导出、Excel处理等功能。',
                    categoryId: categories.find(c => c.name === '数据分析').id,
                    categoryName: '数据分析',
                    authorId: adminId,
                    authorName: '管理员',
                    status: 'approved',
                    downloadCount: 238,
                    favoriteCount: 45,
                    zipFile: 'openclaw-meituan-process.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    name: 'weather',
                    description: '获取当前天气和预报，通过 wttr.in 或 Open-Meteo。支持查询任意地点的天气信息。',
                    categoryId: categories.find(c => c.name === 'AI智能').id,
                    categoryName: 'AI智能',
                    authorId: adminId,
                    authorName: '管理员',
                    status: 'approved',
                    downloadCount: 185,
                    favoriteCount: 32,
                    zipFile: 'weather.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    name: 'searxng',
                    description: '使用本地 SearXNG 实例进行隐私保护的元搜索。搜索网页、图片、新闻，无需外部 API 依赖。',
                    categoryId: categories.find(c => c.name === '开发工具').id,
                    categoryName: '开发工具',
                    authorId: adminId,
                    authorName: '管理员',
                    status: 'approved',
                    downloadCount: 156,
                    favoriteCount: 28,
                    zipFile: 'searxng.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    name: 'healthcheck',
                    description: '主机安全加固和风险容忍度配置。进行安全审计、防火墙/SSH/更新加固、风险评估等。',
                    categoryId: categories.find(c => c.name === '安全合规').id,
                    categoryName: '安全合规',
                    authorId: adminId,
                    authorName: '管理员',
                    status: 'approved',
                    downloadCount: 134,
                    favoriteCount: 25,
                    zipFile: 'healthcheck.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    name: 'feishu-doc',
                    description: '飞书文档读写操作技能。支持文档读取、写入、追加内容、创建表格、上传图片等操作。',
                    categoryId: categories.find(c => c.name === '通讯协作').id,
                    categoryName: '通讯协作',
                    authorId: defaultUsers.find(u => u.username === 'demo').id,
                    authorName: '演示用户',
                    status: 'approved',
                    downloadCount: 98,
                    favoriteCount: 18,
                    zipFile: 'feishu-doc.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    name: 'find-skills',
                    description: '帮助用户发现和安装agent技能。当用户询问如何做某事时，帮助寻找可用的技能。',
                    categoryId: categories.find(c => c.name === '效率提升').id,
                    categoryName: '效率提升',
                    authorId: adminId,
                    authorName: '管理员',
                    status: 'pending',
                    downloadCount: 0,
                    favoriteCount: 0,
                    zipFile: 'find-skills.zip',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ];
            this.set(this.KEYS.SKILLS, demoSkills);
            console.log('演示技能数据已初始化');
        }

        // 初始化收藏
        if (!this.get(this.KEYS.FAVORITES)) {
            this.set(this.KEYS.FAVORITES, {});
        }
    },

    /**
     * 生成ID
     */
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * 获取数据
     */
    get: function(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    /**
     * 设置数据
     */
    set: function(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    /**
     * 删除数据
     */
    remove: function(key) {
        localStorage.removeItem(key);
    },

    /**
     * 获取所有分类
     */
    getCategories: function() {
        return this.get(this.KEYS.CATEGORIES) || [];
    },

    /**
     * 添加分类
     */
    addCategory: function(category) {
        const categories = this.getCategories();
        category.id = this.generateId();
        categories.push(category);
        this.set(this.KEYS.CATEGORIES, categories);
        return category;
    },

    /**
     * 更新分类
     */
    updateCategory: function(id, data) {
        const categories = this.getCategories();
        const index = categories.findIndex(c => c.id === id);
        if (index !== -1) {
            categories[index] = { ...categories[index], ...data };
            this.set(this.KEYS.CATEGORIES, categories);
            return true;
        }
        return false;
    },

    /**
     * 删除分类
     */
    deleteCategory: function(id) {
        let categories = this.getCategories();
        categories = categories.filter(c => c.id !== id);
        this.set(this.KEYS.CATEGORIES, categories);
        return true;
    },

    /**
     * 获取所有技能
     */
    getSkills: function() {
        return this.get(this.KEYS.SKILLS) || [];
    },

    /**
     * 根据ID获取技能
     */
    getSkillById: function(id) {
        const skills = this.getSkills();
        return skills.find(s => s.id === id);
    },

    /**
     * 添加技能
     */
    addSkill: function(skill) {
        const skills = this.getSkills();
        skill.id = this.generateId();
        skill.status = 'pending'; // 新添加的技能需要审核
        skill.downloadCount = 0;
        skill.favoriteCount = 0;
        skill.createdAt = new Date().toISOString();
        skill.updatedAt = new Date().toISOString();
        skills.push(skill);
        this.set(this.KEYS.SKILLS, skills);
        return skill;
    },

    /**
     * 更新技能
     */
    updateSkill: function(id, data) {
        const skills = this.getSkills();
        const index = skills.findIndex(s => s.id === id);
        if (index !== -1) {
            skills[index] = { ...skills[index], ...data, updatedAt: new Date().toISOString() };
            this.set(this.KEYS.SKILLS, skills);
            return true;
        }
        return false;
    },

    /**
     * 删除技能
     */
    deleteSkill: function(id) {
        let skills = this.getSkills();
        skills = skills.filter(s => s.id !== id);
        this.set(this.KEYS.SKILLS, skills);
        
        // 同时从所有用户的收藏中移除
        const favorites = this.get(this.KEYS.FAVORITES) || {};
        for (let userId in favorites) {
            favorites[userId] = favorites[userId].filter(fid => fid !== id);
        }
        this.set(this.KEYS.FAVORITES, favorites);
        
        return true;
    },

    /**
     * 获取所有用户
     */
    getUsers: function() {
        return this.get(this.KEYS.USERS) || [];
    },

    /**
     * 根据用户名查找用户
     */
    getUserByUsername: function(username) {
        const users = this.getUsers();
        return users.find(u => u.username === username);
    },

    /**
     * 添加用户（注册）
     */
    addUser: function(user) {
        const users = this.getUsers();
        user.id = this.generateId();
        user.role = 'user'; // 默认为普通用户
        user.createdAt = new Date().toISOString();
        users.push(user);
        this.set(this.KEYS.USERS, users);
        return user;
    },

    /**
     * 更新用户信息
     */
    updateUser: function(id, data) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...data };
            this.set(this.KEYS.USERS, users);
            return true;
        }
        return false;
    },

    /**
     * 获取当前登录用户
     */
    getCurrentUser: function() {
        return this.get(this.KEYS.CURRENT_USER);
    },

    /**
     * 设置当前登录用户
     */
    setCurrentUser: function(user) {
        this.set(this.KEYS.CURRENT_USER, user);
    },

    /**
     * 清除当前登录用户（退出登录）
     */
    clearCurrentUser: function() {
        this.remove(this.KEYS.CURRENT_USER);
    },

    /**
     * 获取用户的收藏列表
     */
    getUserFavorites: function(userId) {
        const favorites = this.get(this.KEYS.FAVORITES) || {};
        return favorites[userId] || [];
    },

    /**
     * 添加收藏
     */
    addFavorite: function(userId, skillId) {
        const favorites = this.get(this.KEYS.FAVORITES) || {};
        if (!favorites[userId]) {
            favorites[userId] = [];
        }
        if (!favorites[userId].includes(skillId)) {
            favorites[userId].push(skillId);
            this.set(this.KEYS.FAVORITES, favorites);
            
            // 增加技能的收藏计数
            const skill = this.getSkillById(skillId);
            if (skill) {
                this.updateSkill(skillId, { favoriteCount: (skill.favoriteCount || 0) + 1 });
            }
        }
        return true;
    },

    /**
     * 移除收藏
     */
    removeFavorite: function(userId, skillId) {
        const favorites = this.get(this.KEYS.FAVORITES) || {};
        if (favorites[userId]) {
            favorites[userId] = favorites[userId].filter(id => id !== skillId);
            this.set(this.KEYS.FAVORITES, favorites);
            
            // 减少技能的收藏计数
            const skill = this.getSkillById(skillId);
            if (skill && skill.favoriteCount > 0) {
                this.updateSkill(skillId, { favoriteCount: skill.favoriteCount - 1 });
            }
        }
        return true;
    },

    /**
     * 检查是否已收藏
     */
    isFavorite: function(userId, skillId) {
        const favorites = this.getUserFavorites(userId);
        return favorites.includes(skillId);
    }
};

// 初始化数据
Storage.init();
