/**
 * Auth Module - 用户认证模块
 * 处理用户注册、登录、退出、权限检查
 */

const Auth = {
    /**
     * 当前用户
     */
    currentUser: null,

    /**
     * 初始化
     */
    init: function() {
        this.currentUser = Storage.getCurrentUser();
        this.updateNav();
    },

    /**
     * 更新导航栏显示（根据登录状态）
     */
    updateNav: function() {
        const authLinks = document.getElementById('authLinks');
        const guestLinks = document.getElementById('guestLinks');
        
        if (this.isLoggedIn()) {
            if (authLinks) authLinks.style.display = 'inline';
            if (guestLinks) guestLinks.style.display = 'none';
        } else {
            if (authLinks) authLinks.style.display = 'none';
            if (guestLinks) guestLinks.style.display = 'inline';
        }
    },

    /**
     * 检查是否已登录
     */
    isLoggedIn: function() {
        return !!this.currentUser && !!this.currentUser.id;
    },

    /**
     * 检查是否是管理员
     */
    isAdmin: function() {
        return this.isLoggedIn() && this.currentUser.role === 'admin';
    },

    /**
     * 获取当前用户
     */
    getCurrentUser: function() {
        return this.currentUser;
    },

    /**
     * 用户登录
     */
    login: function(username, password) {
        // 验证输入
        if (!username || !password) {
            return { success: false, message: '请输入用户名和密码' };
        }

        // 查找用户
        const user = Storage.getUserByUsername(username);
        if (!user) {
            return { success: false, message: '用户不存在' };
        }

        // 验证密码
        if (user.password !== password) {
            return { success: false, message: '密码错误' };
        }

        // 保存登录状态
        this.currentUser = user;
        Storage.setCurrentUser(user);
        this.updateNav();

        return { success: true, message: '登录成功', user: user };
    },

    /**
     * 用户注册
     */
    register: function(username, password, nickname, email) {
        // 验证输入
        if (!username || !password || !nickname) {
            return { success: false, message: '请填写必填项' };
        }

        if (password.length < 6) {
            return { success: false, message: '密码长度至少6位' };
        }

        // 检查用户名是否已存在
        const existingUser = Storage.getUserByUsername(username);
        if (existingUser) {
            return { success: false, message: '用户名已存在' };
        }

        // 创建用户
        const user = {
            username: username,
            password: password,
            nickname: nickname,
            email: email || '',
            role: 'user'
        };

        Storage.addUser(user);
        return { success: true, message: '注册成功，请登录' };
    },

    /**
     * 退出登录
     */
    logout: function() {
        this.currentUser = null;
        Storage.clearCurrentUser();
        this.updateNav();
        router.navigate('home');
        return true;
    },

    /**
     * 更新个人资料
     */
    updateProfile: function(data) {
        if (!this.isLoggedIn()) {
            return { success: false, message: '请先登录' };
        }

        const updated = Storage.updateUser(this.currentUser.id, data);
        if (updated) {
            // 更新当前用户信息
            this.currentUser = { ...this.currentUser, ...data };
            Storage.setCurrentUser(this.currentUser);
            return { success: true, message: '更新成功' };
        } else {
            return { success: false, message: '更新失败' };
        }
    },

    /**
     * 修改密码
     */
    changePassword: function(oldPassword, newPassword) {
        if (!this.isLoggedIn()) {
            return { success: false, message: '请先登录' };
        }

        if (this.currentUser.password !== oldPassword) {
            return { success: false, message: '原密码错误' };
        }

        if (newPassword.length < 6) {
            return { success: false, message: '新密码长度至少6位' };
        }

        const updated = Storage.updateUser(this.currentUser.id, { password: newPassword });
        if (updated) {
            this.currentUser.password = newPassword;
            Storage.setCurrentUser(this.currentUser);
            return { success: true, message: '密码修改成功' };
        } else {
            return { success: false, message: '修改失败' };
        }
    },

    /**
     * 需要登录才能访问 - 检查并重定向
     */
    requireLogin: function() {
        if (!this.isLoggedIn()) {
            router.navigate('login');
            return false;
        }
        return true;
    },

    /**
     * 需要管理员权限
     */
    requireAdmin: function() {
        if (!this.isLoggedIn()) {
            router.navigate('login');
            return false;
        }
        if (!this.isAdmin()) {
            alert('需要管理员权限');
            router.navigate('home');
            return false;
        }
        return true;
    }
};

// 在页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    Auth.init();
});
