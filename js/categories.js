/**
 * Categories Module - 分类管理模块
 * 处理分类的增删改查（仅管理员）
 */

const Categories = {
    /**
     * 获取所有分类
     */
    getAll: function() {
        return Storage.getCategories();
    },

    /**
     * 添加分类
     */
    add: function(name, description) {
        if (!Auth.isAdmin()) {
            return { success: false, message: '需要管理员权限' };
        }

        if (!name || !name.trim()) {
            return { success: false, message: '分类名称不能为空' };
        }

        const category = {
            name: name.trim(),
            description: description ? description.trim() : ''
        };

        Storage.addCategory(category);
        return { success: true, message: '添加成功', category: category };
    },

    /**
     * 更新分类
     */
    update: function(id, name, description) {
        if (!Auth.isAdmin()) {
            return { success: false, message: '需要管理员权限' };
        }

        if (!name || !name.trim()) {
            return { success: false, message: '分类名称不能为空' };
        }

        const updated = Storage.updateCategory(id, {
            name: name.trim(),
            description: description ? description.trim() : ''
        });

        if (updated) {
            return { success: true, message: '更新成功' };
        } else {
            return { success: false, message: '分类不存在' };
        }
    },

    /**
     * 删除分类
     */
    delete: function(id) {
        if (!Auth.isAdmin()) {
            return { success: false, message: '需要管理员权限' };
        }

        // 检查是否有技能使用这个分类
        const skills = Storage.getSkills();
        const hasSkills = skills.some(s => s.categoryId === id);
        if (hasSkills) {
            return { success: false, message: '该分类下还有技能，无法删除' };
        }

        Storage.deleteCategory(id);
        return { success: true, message: '删除成功' };
    },

    /**
     * 获取分类选项HTML（用于下拉选择）
     */
    getOptionsHtml: function(selectedId = null) {
        const categories = this.getAll();
        let html = '<option value="">请选择分类</option>';
        categories.forEach(cat => {
            const selected = cat.id === selectedId ? 'selected' : '';
            html += `<option value="${cat.id}">${Skills.escapeHtml(cat.name)}</option>`;
        });
        return html;
    },

    /**
     * 渲染分类管理表格
     */
    renderTable: function() {
        const categories = this.getAll();
        
        if (categories.length === 0) {
            return '<div class="empty-state"><div class="empty-state-text">暂无分类，请添加分类</div></div>';
        }

        let html = `
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>分类名称</th>
                            <th>描述</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        categories.forEach(cat => {
            html += `
                <tr>
                    <td><strong>${Skills.escapeHtml(cat.name)}</strong></td>
                    <td>${Skills.escapeHtml(cat.description || '-')}</td>
                    <td>
                        <div class="btn-group">
                            <button class="btn btn-sm btn-secondary" onclick="Categories.openEditModal('${cat.id}')">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="Categories.deleteCategory('${cat.id}')">删除</button>
                        </div>
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        return html;
    },

    /**
     * 打开编辑模态框
     */
    openEditModal: function(id) {
        const categories = this.getAll();
        const category = categories.find(c => c.id === id);
        if (!category) return;

        const modal = document.getElementById('categoryModal');
        document.getElementById('categoryModalTitle').textContent = '编辑分类';
        document.getElementById('categoryId').value = category.id;
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryDescription').value = category.description || '';
        modal.classList.add('active');
    },

    /**
     * 打开新增模态框
     */
    openAddModal: function() {
        const modal = document.getElementById('categoryModal');
        document.getElementById('categoryModalTitle').textContent = '新增分类';
        document.getElementById('categoryId').value = '';
        document.getElementById('categoryName').value = '';
        document.getElementById('categoryDescription').value = '';
        modal.classList.add('active');
    },

    /**
     * 关闭模态框
     */
    closeModal: function() {
        const modal = document.getElementById('categoryModal');
        modal.classList.remove('active');
    },

    /**
     * 保存分类（新增或编辑）
     */
    saveCategory: function() {
        const id = document.getElementById('categoryId').value;
        const name = document.getElementById('categoryName').value;
        const description = document.getElementById('categoryDescription').value;

        let result;
        if (id) {
            result = this.update(id, name, description);
        } else {
            result = this.add(name, description);
        }

        alert(result.message);
        if (result.success) {
            this.closeModal();
            // 刷新表格
            document.getElementById('categoryList').innerHTML = this.renderTable();
        }
    },

    /**
     * 删除分类
     */
    deleteCategory: function(id) {
        if (!confirm('确定要删除这个分类吗？')) return;
        
        const result = this.delete(id);
        alert(result.message);
        if (result.success) {
            document.getElementById('categoryList').innerHTML = this.renderTable();
        }
    }
};
