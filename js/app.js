/**
 * App Main Module - 主应用模块
 * 处理路由和页面渲染
 */

const router = {
    /**
     * 当前页面
     */
    currentPage: 'home',

    /**
     * 当前参数
     */
    params: {},

    /**
     * 路由导航
     */
    navigate: function(page, params = {}) {
        this.currentPage = page;
        this.params = params;
        this.renderCurrentPage();
        // 滚动到顶部
        window.scrollTo(0, 0);
    },

    /**
     * 渲染当前页面
     */
    renderCurrentPage: function() {
        const mainContent = document.getElementById('mainContent');
        let html = '';

        switch (this.currentPage) {
            case 'home':
                html = this.renderHome();
                break;
            case 'login':
                html = this.renderLogin();
                break;
            case 'register':
                html = this.renderRegister();
                break;
            case 'profile':
                if (!Auth.requireLogin()) return;
                html = this.renderProfile();
                break;
            case 'skill-detail':
                html = this.renderSkillDetail();
                break;
            default:
                html = this.renderHome();
        }

        mainContent.innerHTML = html;
        this.bindEvents();
    },

    /**
     * 渲染首页
     */
    renderHome: function() {
        const topSkills = Skills.getTopRanked();
        const allSkills = Skills.searchSkills('');

        return `
            <div class="home-layout">
                <div class="main-section">
                    <div class="card">
                        <h2 class="section-title">技能搜索</h2>
                        <div class="search-box">
                            <input type="text" id="searchInput" placeholder="搜索技能名称、描述...">
                            <span class="search-icon">🔍</span>
                        </div>
                        <div class="filter-bar">
                            <div class="filter-item">
                                <label>分类：</label>
                                <select id="categoryFilter">
                                    <option value="">全部分类</option>
                                    ${Categories.getAll().map(c => `<option value="${c.id}">${Skills.escapeHtml(c.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>

                    <h2 class="section-title" style="margin-top: 24px;">全部技能</h2>
                    <div id="skillsList" class="grid">
                        ${allSkills.length === 0 ? 
                            '<div class="card" style="grid-column: 1/-1;"><div class="empty-state-text">暂无技能</div></div>' :
                            allSkills.map(s => Skills.renderSkillCard(s)).join('')
                        }
                    </div>
                </div>

                <div class="sidebar-section">
                    <div class="card">
                        <h2 class="section-title">🏆 技能排行榜</h2>
                        <div class="ranking-list">
                            ${topSkills.map((skill, index) => `
                                <div class="ranking-item" onclick="router.navigate('skill-detail', {id: '${skill.id}'})" style="cursor: pointer;">
                                    <div class="ranking-position ${index < 3 ? `top${index+1}` : ''}">${index+1}</div>
                                    <div class="ranking-info">
                                        <div class="ranking-name">${Skills.escapeHtml(skill.name)}</div>
                                        <div class="ranking-stats">⬇️ ${skill.downloadCount || 0} 下载</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 渲染登录页
     */
    renderLogin: function() {
        return `
            <div class="auth-container">
                <div class="card">
                    <h2 class="auth-title">用户登录</h2>
                    <form id="loginForm">
                        <div class="form-group">
                            <label>用户名</label>
                            <input type="text" id="username" name="username" placeholder="请输入用户名">
                        </div>
                        <div class="form-group">
                            <label>密码</label>
                            <input type="password" id="password" name="password" placeholder="请输入密码">
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">登录</button>
                    </form>
                    <div class="auth-footer">
                        还没有账号？<a href="#" onclick="router.navigate('register'); return false;">立即注册</a>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 渲染注册页
     */
    renderRegister: function() {
        return `
            <div class="auth-container">
                <div class="card">
                    <h2 class="auth-title">用户注册</h2>
                    <form id="registerForm">
                        <div class="form-group">
                            <label>用户名 *</label>
                            <input type="text" id="username" name="username" placeholder="请输入用户名">
                        </div>
                        <div class="form-group">
                            <label>昵称 *</label>
                            <input type="text" id="nickname" name="nickname" placeholder="请输入显示昵称">
                        </div>
                        <div class="form-group">
                            <label>密码 *</label>
                            <input type="password" id="password" name="password" placeholder="密码至少6位">
                        </div>
                        <div class="form-group">
                            <label>确认密码 *</label>
                            <input type="password" id="confirmPassword" name="confirmPassword" placeholder="再次输入密码">
                        </div>
                        <div class="form-group">
                            <label>邮箱 (可选)</label>
                            <input type="email" id="email" name="email" placeholder="请输入邮箱">
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">注册</button>
                    </form>
                    <div class="auth-footer">
                        已有账号？<a href="#" onclick="router.navigate('login'); return false;">立即登录</a>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 渲染个人中心
     */
    renderProfile: function() {
        const user = Auth.getCurrentUser();
        const isAdmin = Auth.isAdmin();

        return `
            <div class="profile-layout">
                <div class="profile-sidebar">
                    <div class="profile-user-info">
                        <div class="profile-user-name">${Skills.escapeHtml(user.nickname || user.username)}</div>
                        <div class="profile-user-role">${user.role === 'admin' ? '管理员' : '普通用户'}</div>
                    </div>
                    <div class="profile-sidebar-menu">
                        <button class="sidebar-link active" data-tab="profile" onclick="app.switchTab('profile')">👤 个人资料</button>
                        <button class="sidebar-link" data-tab="my-skills" onclick="app.switchTab('my-skills')">📝 我的技能</button>
                        <button class="sidebar-link" data-tab="my-favorites" onclick="app.switchTab('my-favorites')">🤍 我的收藏</button>
                        ${isAdmin ? `
                            <button class="sidebar-link" data-tab="review" onclick="app.switchTab('review')">🔍 技能审核</button>
                            <button class="sidebar-link" data-tab="categories" onclick="app.switchTab('categories')">📁 分类管理</button>
                        ` : ''}
                        <button class="sidebar-link" onclick="Auth.logout()" style="border-top: 1px solid var(--border-color-light); margin-top: 10px; color: var(--danger-color);">
                            🚪 退出登录
                        </button>
                    </div>
                </div>

                <div class="profile-content">
                    <div id="tab-profile" class="card tab-content active">
                        ${this.renderProfileTab(user)}
                    </div>

                    <div id="tab-my-skills" class="card tab-content">
                        ${this.renderMySkillsTab()}
                    </div>

                    <div id="tab-my-favorites" class="card tab-content">
                        ${this.renderMyFavoritesTab()}
                    </div>

                    ${isAdmin ? `
                        <div id="tab-review" class="card tab-content">
                            ${this.renderReviewTab()}
                        </div>
                        <div id="tab-categories" class="card tab-content">
                            ${this.renderCategoriesTab()}
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- 分类编辑模态框 -->
            ${isAdmin ? this.renderCategoryModal() : ''}
        `;
    },

    /**
     * 渲染个人资料标签页
     */
    renderProfileTab: function(user) {
        return `
            <form id="profileForm">
                <div class="form-group">
                    <label>用户名</label>
                    <input type="text" value="${Skills.escapeHtml(user.username)}" disabled>
                    <div class="form-hint">用户名不可修改</div>
                </div>
                <div class="form-group">
                    <label>昵称</label>
                    <input type="text" id="nickname" value="${Skills.escapeHtml(user.nickname || '')}" placeholder="请输入昵称">
                </div>
                <div class="form-group">
                    <label>邮箱</label>
                    <input type="email" id="email" value="${Skills.escapeHtml(user.email || '')}" placeholder="请输入邮箱">
                </div>
                <div class="form-group">
                    <label>用户角色</label>
                    <input type="text" value="${user.role === 'admin' ? '管理员' : '普通用户'}" disabled>
                </div>
                <button type="submit" class="btn btn-primary">保存修改</button>
            </form>

            <hr style="margin: 32px 0; border: none; border-top: 1px solid #eee;">

            <h3 style="margin-bottom: 16px;">修改密码</h3>
            <form id="changePasswordForm">
                <div class="form-group">
                    <label>原密码</label>
                    <input type="password" id="oldPassword" placeholder="请输入原密码">
                </div>
                <div class="form-group">
                    <label>新密码</label>
                    <input type="password" id="newPassword" placeholder="请输入新密码（至少6位）">
                </div>
                <div class="form-group">
                    <label>确认新密码</label>
                    <input type="password" id="confirmNewPassword" placeholder="再次输入新密码">
                </div>
                <button type="submit" class="btn btn-secondary">修改密码</button>
            </form>
        `;
    },

    /**
     * 渲染我的技能标签页
     */
    renderMySkillsTab: function() {
        const mySkills = Skills.getMySkills();

        return `
            <div style="margin-bottom: 20px;">
                <button class="btn btn-primary" onclick="app.openAddSkillModal()">+ 新增技能</button>
            </div>
            ${mySkills.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">您还没有上传任何技能</div>
                </div>
            ` : `
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>技能名称</th>
                                <th>分类</th>
                                <th>状态</th>
                                <th>下载量</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${mySkills.map(s => `
                                <tr>
                                    <td>${Skills.escapeHtml(s.name)}</td>
                                    <td>${Skills.escapeHtml(s.categoryName)}</td>
                                    <td><span class="${Skills.getStatusBadgeClass(s.status)}">${Skills.getStatusText(s.status)}</span></td>
                                    <td>${s.downloadCount || 0}</td>
                                    <td>
                                        <div class="btn-group">
                                            <button class="btn btn-sm btn-secondary" onclick="app.openEditSkillModal('${s.id}')">编辑</button>
                                            <button class="btn btn-sm btn-danger" onclick="app.deleteSkill('${s.id}')">删除</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}

            <!-- 新增/编辑技能模态框 -->
            <div id="skillModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 class="modal-title" id="skillModalTitle">新增技能</h3>
                        <button class="modal-close" onclick="app.closeSkillModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <form id="skillForm">
                            <input type="hidden" id="skillId">
                            <div class="form-group">
                                <label>技能名称 *</label>
                                <input type="text" id="skillName" placeholder="请输入技能名称">
                            </div>
                            <div class="form-group">
                                <label>分类 *</label>
                                <select id="skillCategory">
                                    ${Categories.getOptionsHtml()}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>技能描述 *</label>
                                <textarea id="skillDescription" placeholder="描述您的技能功能和特点"></textarea>
                            </div>
                            <div class="form-group">
                                <label>技能压缩包</label>
                                <input type="file" id="skillZipFile" accept=".zip,.rar,.7z">
                                <div class="form-hint">纯静态演示，实际文件上传功能需要后端支持</div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="app.closeSkillModal()">取消</button>
                        <button class="btn btn-primary" onclick="app.saveSkill()">保存</button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 渲染我的收藏标签页
     */
    renderMyFavoritesTab: function() {
        const favorites = Skills.getMyFavorites();

        if (favorites.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">🤍</div>
                    <div class="empty-state-text">您还没有收藏任何技能</div>
                </div>
            `;
        }

        return `
            <div class="grid">
                ${favorites.map(s => Skills.renderSkillCard(s)).join('')}
            </div>
        `;
    },

    /**
     * 渲染审核标签页
     */
    renderReviewTab: function() {
        const pendingSkills = Skills.getPendingSkills();

        if (pendingSkills.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">✅</div>
                    <div class="empty-state-text">当前没有待审核的技能</div>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>技能名称</th>
                            <th>分类</th>
                            <th>上传者</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pendingSkills.map(s => `
                            <tr>
                                <td>${Skills.escapeHtml(s.name)}</td>
                                <td>${Skills.escapeHtml(s.categoryName)}</td>
                                <td>${Skills.escapeHtml(s.authorName)}</td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-sm btn-success" onclick="app.approveSkill('${s.id}')">通过</button>
                                        <button class="btn btn-sm btn-danger" onclick="app.rejectSkill('${s.id}')">拒绝</button>
                                        <button class="btn btn-sm btn-secondary" onclick="router.navigate('skill-detail', {id: '${s.id}'})">查看</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    /**
     * 渲染分类管理标签页
     */
    renderCategoriesTab: function() {
        return `
            <div style="margin-bottom: 20px;">
                <button class="btn btn-primary" onclick="Categories.openAddModal()">+ 新增分类</button>
            </div>
            <div id="categoryList">
                ${Categories.renderTable()}
            </div>
        `;
    },

    /**
     * 渲染分类模态框
     */
    renderCategoryModal: function() {
        return `
            <div id="categoryModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 class="modal-title" id="categoryModalTitle">新增分类</h3>
                        <button class="modal-close" onclick="Categories.closeModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="categoryId">
                        <div class="form-group">
                            <label>分类名称 *</label>
                            <input type="text" id="categoryName" placeholder="请输入分类名称">
                        </div>
                        <div class="form-group">
                            <label>分类描述</label>
                            <textarea id="categoryDescription" placeholder="描述这个分类"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="Categories.closeModal()">取消</button>
                        <button class="btn btn-primary" onclick="Categories.saveCategory()">保存</button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 渲染技能详情页
     */
    renderSkillDetail: function() {
        const skillId = this.params.id;
        const skill = Storage.getSkillById(skillId);

        if (!skill) {
            return `
                <div class="card">
                    <div class="alert alert-error">技能不存在</div>
                    <button class="btn btn-primary" onclick="router.navigate('home')">返回首页</button>
                </div>
            `;
        }

        const currentUser = Auth.getCurrentUser();
        const isFavorite = currentUser ? Storage.isFavorite(currentUser.id, skill.id) : false;
        const favText = isFavorite ? '取消收藏' : '收藏';

        return `
            <div class="card">
                <div class="skill-detail-header">
                    <div>
                        <h1 class="skill-detail-title">${Skills.escapeHtml(skill.name)}</h1>
                        <span class="skill-category">${Skills.escapeHtml(skill.categoryName)}</span>
                        <span class="${Skills.getStatusBadgeClass(skill.status)}">${Skills.getStatusText(skill.status)}</span>
                    </div>
                    ${Auth.isLoggedIn() ? `
                        <button class="btn ${isFavorite ? 'btn-secondary' : 'btn-outline'}" onclick="Skills.toggleFavorite('${skill.id}'); router.navigate('skill-detail', {id: '${skill.id}'});">
                            ${isFavorite ? '❤️ 已收藏' : '🤍 收藏'}
                        </button>
                    ` : ''}
                </div>

                <div class="skill-detail-meta">
                    <span>👤 作者：${Skills.escapeHtml(skill.authorName)}</span>
                    <span>⬇️ 下载：${skill.downloadCount || 0}</span>
                    <span>❤️ 收藏：${skill.favoriteCount || 0}</span>
                    <span>📅 创建：${new Date(skill.createdAt).toLocaleDateString()}</span>
                </div>

                <div class="skill-detail-description">
                    ${Skills.escapeHtml(skill.description).replace(/\n/g, '<br>')}
                </div>

                ${skill.status === 'rejected' && skill.rejectReason ? `
                    <div class="alert alert-error">
                        <strong>拒绝原因：</strong>${Skills.escapeHtml(skill.rejectReason)}
                    </div>
                ` : ''}

                <div class="skill-detail-info">
                    <h4>📦 下载信息</h4>
                    <p>文件名：${Skills.escapeHtml(skill.zipFile)}</p>
                    <button class="btn btn-primary">点击下载</button>
                    <p style="margin-top: 12px; font-size: 14px; color: var(--text-secondary);">
                        注意：这是纯静态演示，实际下载功能需要后端服务器支持
                    </p>
                </div>

                <div style="margin-top: 24px;">
                    <button class="btn btn-outline" onclick="router.navigate('home')">返回首页</button>
                </div>
            </div>
        `;
    },

    /**
     * 绑定页面事件
     */
    bindEvents: function() {
        // 登录表单
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const result = Auth.login(username, password);
                if (result.success) {
                    alert(result.message);
                    router.navigate('profile');
                } else {
                    alert(result.message);
                }
            });
        }

        // 注册表单
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const nickname = document.getElementById('nickname').value;
                const password = document.getElementById('password').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                const email = document.getElementById('email') ? document.getElementById('email').value : '';

                if (password !== confirmPassword) {
                    alert('两次输入的密码不一致');
                    return;
                }

                const result = Auth.register(username, password, nickname, email);
                if (result.success) {
                    alert(result.message);
                    router.navigate('login');
                } else {
                    alert(result.message);
                }
            });
        }

        // 更新个人资料表单
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const nickname = document.getElementById('nickname').value;
                const email = document.getElementById('email').value;
                const result = Auth.updateProfile({ nickname, email });
                alert(result.message);
            });
        }

        // 修改密码表单
        const changePasswordForm = document.getElementById('changePasswordForm');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const oldPassword = document.getElementById('oldPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmNewPassword = document.getElementById('confirmNewPassword').value;

                if (newPassword !== confirmNewPassword) {
                    alert('两次输入的新密码不一致');
                    return;
                }

                const result = Auth.changePassword(oldPassword, newPassword);
                alert(result.message);
                if (result.success) {
                    document.getElementById('oldPassword').value = '';
                    document.getElementById('newPassword').value = '';
                    document.getElementById('confirmNewPassword').value = '';
                }
            });
        }

        // 搜索输入
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        if (searchInput) {
            const doSearch = () => {
                const keyword = searchInput.value;
                const categoryId = categoryFilter ? categoryFilter.value : null;
                const results = Skills.searchSkills(keyword, categoryId);
                const skillsList = document.getElementById('skillsList');
                if (results.length === 0) {
                    skillsList.innerHTML = '<div class="card" style="grid-column: 1/-1;"><div class="empty-state-text">没有找到相关技能</div></div>';
                } else {
                    skillsList.innerHTML = results.map(s => Skills.renderSkillCard(s)).join('');
                }
            };

            searchInput.addEventListener('input', doSearch);
            if (categoryFilter) {
                categoryFilter.addEventListener('change', doSearch);
            }
        }

        // 点击模态框背景关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.classList.remove('active');
                }
            });
        });
    }
};

/**
 * App 全局方法
 */
const app = {
    /**
     * 切换标签页
     */
    switchTab: function(tabName) {
        // 移除所有active
        document.querySelectorAll('.sidebar-link').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        // 添加active到当前
        document.querySelector(`.sidebar-link[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`tab-${tabName}`).classList.add('active');
    },

    /**
     * 打开新增技能模态框
     */
    openAddSkillModal: function() {
        document.getElementById('skillModalTitle').textContent = '新增技能';
        document.getElementById('skillId').value = '';
        document.getElementById('skillName').value = '';
        document.getElementById('skillDescription').value = '';
        document.getElementById('skillCategory').value = '';
        document.getElementById('skillModal').classList.add('active');
    },

    /**
     * 打开编辑技能模态框
     */
    openEditSkillModal: function(id) {
        const skill = Storage.getSkillById(id);
        if (!skill) return;

        document.getElementById('skillModalTitle').textContent = '编辑技能';
        document.getElementById('skillId').value = skill.id;
        document.getElementById('skillName').value = skill.name;
        document.getElementById('skillDescription').value = skill.description;
        document.getElementById('skillCategory').value = skill.categoryId;
        document.getElementById('skillModal').classList.add('active');
    },

    /**
     * 关闭技能模态框
     */
    closeSkillModal: function() {
        document.getElementById('skillModal').classList.remove('active');
    },

    /**
     * 保存技能（新增或编辑）
     */
    saveSkill: function() {
        const id = document.getElementById('skillId').value;
        const name = document.getElementById('skillName').value;
        const description = document.getElementById('skillDescription').value;
        const categoryId = document.getElementById('skillCategory').value;
        const zipFile = document.getElementById('skillZipFile').files[0];

        if (!name || !description || !categoryId) {
            alert('请填写必填项（名称、描述、分类）');
            return;
        }

        const data = { name, description, categoryId };
        if (zipFile) {
            data.zipFile = zipFile.name;
        }

        let result;
        if (id) {
            result = Skills.updateSkill(id, data);
        } else {
            result = Skills.addSkill(data);
        }

        alert(result.message);
        if (result.success) {
            this.closeSkillModal();
            // 刷新列表
            document.getElementById('tab-my-skills').innerHTML = router.renderMySkillsTab();
        }
    },

    /**
     * 删除技能
     */
    deleteSkill: function(id) {
        if (!confirm('确定要删除这个技能吗？')) return;

        const result = Skills.deleteSkill(id);
        alert(result.message);
        if (result.success) {
            document.getElementById('tab-my-skills').innerHTML = router.renderMySkillsTab();
        }
    },

    /**
     * 通过审核
     */
    approveSkill: function(id) {
        const result = Skills.reviewSkill(id, 'approved');
        alert(result.message);
        if (result.success) {
            document.getElementById('tab-review').innerHTML = router.renderReviewTab();
        }
    },

    /**
     * 拒绝审核
     */
    rejectSkill: function(id) {
        const reason = prompt('请输入拒绝原因：');
        if (reason === null) return;

        const result = Skills.reviewSkill(id, 'rejected', reason);
        alert(result.message);
        if (result.success) {
            document.getElementById('tab-review').innerHTML = router.renderReviewTab();
        }
    }
};

// 点击移动端菜单切换
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const mainMenu = document.getElementById('mainMenu');

    if (menuToggle && mainMenu) {
        menuToggle.addEventListener('click', function() {
            mainMenu.classList.toggle('mobile-open');
        });
    }

    // 初始渲染首页
    router.navigate('home');
});

// 暴露到全局
window.router = router;
window.app = app;
window.Storage = Storage;
window.Auth = Auth;
window.Skills = Skills;
window.Categories = Categories;
