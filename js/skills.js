/**
 * Skills Module - 技能管理模块
 * 处理技能列表、搜索、详情、收藏、审核等
 */

const Skills = {
    /**
     * 搜索技能
     */
    searchSkills: function(keyword, categoryId = null, status = null) {
        let skills = Storage.getSkills();
        
        // 关键词搜索
        if (keyword && keyword.trim()) {
            keyword = keyword.trim().toLowerCase();
            skills = skills.filter(s => 
                s.name.toLowerCase().includes(keyword) || 
                s.description.toLowerCase().includes(keyword) ||
                s.categoryName.toLowerCase().includes(keyword)
            );
        }

        // 按分类筛选
        if (categoryId) {
            skills = skills.filter(s => s.categoryId === categoryId);
        }

        // 按状态筛选
        if (status) {
            skills = skills.filter(s => s.status === status);
        }

        // 只显示已通过的技能给非管理员
        if (!Auth.isAdmin()) {
            skills = skills.filter(s => s.status === 'approved');
        }

        return skills;
    },

    /**
     * 获取排行榜（按下载量排序）
     */
    getTopRanked: function(count = 5) {
        let skills = this.searchSkills(null, null, 'approved');
        skills.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
        return skills.slice(0, count);
    },

    /**
     * 获取我的技能（当前用户上传的）
     */
    getMySkills: function() {
        if (!Auth.isLoggedIn()) return [];
        const skills = Storage.getSkills();
        return skills.filter(s => s.authorId === Auth.getCurrentUser().id);
    },

    /**
     * 获取我收藏的技能
     */
    getMyFavorites: function() {
        if (!Auth.isLoggedIn()) return [];
        const userId = Auth.getCurrentUser().id;
        const favoriteIds = Storage.getUserFavorites(userId);
        const allSkills = Storage.getSkills();
        return allSkills.filter(s => favoriteIds.includes(s.id) && s.status === 'approved');
    },

    /**
     * 添加技能
     */
    addSkill: function(data) {
        if (!Auth.isLoggedIn()) {
            return { success: false, message: '请先登录' };
        }

        const currentUser = Auth.getCurrentUser();
        const category = Storage.getCategories().find(c => c.id === data.categoryId);
        
        const skill = {
            name: data.name,
            description: data.description,
            categoryId: data.categoryId,
            categoryName: category ? category.name : '',
            authorId: currentUser.id,
            authorName: currentUser.nickname || currentUser.username,
            zipFile: data.zipFile || 'uploaded.zip',
            status: Auth.isAdmin() ? 'approved' : 'pending' // 管理员直接通过，普通用户需要审核
        };

        const newSkill = Storage.addSkill(skill);
        return { success: true, message: '添加成功，等待审核', skill: newSkill };
    },

    /**
     * 更新技能
     */
    updateSkill: function(id, data) {
        const skill = Storage.getSkillById(id);
        if (!skill) {
            return { success: false, message: '技能不存在' };
        }

        // 权限检查：只能修改自己的技能，管理员可以修改任何
        if (skill.authorId !== Auth.getCurrentUser().id && !Auth.isAdmin()) {
            return { success: false, message: '无权限修改此技能' };
        }

        // 如果修改了分类，更新分类名称
        if (data.categoryId && data.categoryId !== skill.categoryId) {
            const category = Storage.getCategories().find(c => c.id === data.categoryId);
            if (category) {
                data.categoryName = category.name;
            }
        }

        const updated = Storage.updateSkill(id, data);
        if (updated) {
            return { success: true, message: '更新成功' };
        } else {
            return { success: false, message: '更新失败' };
        }
    },

    /**
     * 删除技能
     */
    deleteSkill: function(id) {
        const skill = Storage.getSkillById(id);
        if (!skill) {
            return { success: false, message: '技能不存在' };
        }

        // 权限检查
        if (skill.authorId !== Auth.getCurrentUser().id && !Auth.isAdmin()) {
            return { success: false, message: '无权限删除此技能' };
        }

        Storage.deleteSkill(id);
        return { success: true, message: '删除成功' };
    },

    /**
     * 审核技能（仅管理员）
     */
    reviewSkill: function(id, status, rejectReason = '') {
        if (!Auth.isAdmin()) {
            return { success: false, message: '需要管理员权限' };
        }

        const data = { 
            status: status,
            rejectReason: rejectReason
        };

        const updated = Storage.updateSkill(id, data);
        if (updated) {
            const message = status === 'approved' ? '审核通过' : '已拒绝';
            return { success: true, message: message };
        } else {
            return { success: false, message: '审核操作失败' };
        }
    },

    /**
     * 切换收藏状态
     */
    toggleFavorite: function(skillId) {
        if (!Auth.isLoggedIn()) {
            return { success: false, message: '请先登录' };
        }

        const userId = Auth.getCurrentUser().id;
        const isFav = Storage.isFavorite(userId, skillId);

        if (isFav) {
            Storage.removeFavorite(userId, skillId);
            return { success: true, message: '已取消收藏', isFavorite: false };
        } else {
            Storage.addFavorite(userId, skillId);
            return { success: true, message: '收藏成功', isFavorite: true };
        }
    },

    /**
     * 获取待审核技能列表
     */
    getPendingSkills: function() {
        const skills = Storage.getSkills();
        return skills.filter(s => s.status === 'pending');
    },

    /**
     * 渲染技能卡片HTML
     */
    renderSkillCard: function(skill) {
        const currentUser = Auth.getCurrentUser();
        const isFavorite = currentUser ? Storage.isFavorite(currentUser.id, skill.id) : false;
        const favClass = isFavorite ? 'active' : '';
        const favHeart = isFavorite ? '❤️' : '🤍';
        
        const statusBadge = {
            'pending': '<span class="badge badge-pending">待审核</span>',
            'approved': '<span class="badge badge-approved">已通过</span>',
            'rejected': '<span class="badge badge-rejected">已拒绝</span>'
        };

        return `
            <div class="skill-card" onclick="router.navigate('skill-detail', {id: '${skill.id}'})">
                <div class="skill-card-header">
                    <div>
                        <h3>${this.escapeHtml(skill.name)}</h3>
                        <span class="skill-category">${this.escapeHtml(skill.categoryName)}</span>
                        ${statusBadge[skill.status] || ''}
                    </div>
                    ${Auth.isLoggedIn() ? `
                        <button class="btn-favorite ${favClass}" onclick="event.stopPropagation(); Skills.toggleFavoriteBtn('${skill.id}', this)">
                            ${favHeart}
                        </button>
                    ` : ''}
                </div>
                <p class="skill-description">${this.escapeHtml(skill.description)}</p>
                <div class="skill-card-footer">
                    <div class="skill-meta">
                        👤 ${this.escapeHtml(skill.authorName)} | 
                        ⬇️ ${skill.downloadCount || 0} | 
                        ❤️ ${skill.favoriteCount || 0}
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 切换收藏按钮状态
     */
    toggleFavoriteBtn: function(skillId, btn) {
        const result = this.toggleFavorite(skillId);
        if (result.success) {
            if (result.isFavorite) {
                btn.classList.add('active');
                btn.innerHTML = '❤️';
            } else {
                btn.classList.remove('active');
                btn.innerHTML = '🤍';
            }
            alert(result.message);
        } else {
            alert(result.message);
        }
    },

    /**
     * HTML转义防XSS
     */
    escapeHtml: function(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * 获取状态标签文本
     */
    getStatusText: function(status) {
        const map = {
            'pending': '待审核',
            'approved': '已通过',
            'rejected': '已拒绝'
        };
        return map[status] || status;
    },

    /**
     * 获取状态CSS类
     */
    getStatusBadgeClass: function(status) {
        const map = {
            'pending': 'badge-pending',
            'approved': 'badge-approved',
            'rejected': 'badge-rejected'
        };
        return 'badge ' + (map[status] || '');
    }
};
