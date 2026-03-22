<template>
  <div class="profile-layout">
    <div class="profile-sidebar">
      <div class="profile-user-info">
        <div class="profile-user-name">{{ currentUser.nickname || currentUser.username }}</div>
        <div class="profile-user-role">{{ currentUser.role === 'admin' ? '管理员' : '普通用户' }}</div>
      </div>
      <div class="profile-sidebar-menu">
        <button
          class="sidebar-link"
          :class="{ active: activeTab === 'profile' }"
          @click="activeTab = 'profile'"
        >
          👤 个人资料
        </button>
        <button
          class="sidebar-link"
          :class="{ active: activeTab === 'my-skills' }"
          @click="activeTab = 'my-skills'"
        >
          📝 我的技能
        </button>
        <button
          class="sidebar-link"
          :class="{ active: activeTab === 'my-favorites' }"
          @click="activeTab = 'my-favorites'"
        >
          🤍 我的收藏
        </button>
        <template v-if="isAdmin">
          <button
            class="sidebar-link"
            :class="{ active: activeTab === 'review' }"
            @click="activeTab = 'review'"
          >
            🔍 技能审核
          </button>
          <button
            class="sidebar-link"
            :class="{ active: activeTab === 'categories' }"
            @click="activeTab = 'categories'"
          >
            📁 分类管理
          </button>
        </template>
        <button
          class="sidebar-link"
          @click="handleLogout"
          style="border-top: 1px solid var(--border-color-light); margin-top: 10px; color: var(--danger-color);"
        >
          🚪 退出登录
        </button>
      </div>
    </div>

    <div class="profile-content">
      <!-- 个人资料 -->
      <div id="tab-profile" class="card tab-content" :class="{ active: activeTab === 'profile' }">
        <form @submit.prevent="handleUpdateProfile">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" :value="currentUser.username" disabled>
            <div class="form-hint">用户名不可修改</div>
          </div>
          <div class="form-group">
            <label>昵称</label>
            <input v-model="profileForm.nickname" type="text" placeholder="请输入昵称">
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input v-model="profileForm.email" type="email" placeholder="请输入邮箱">
          </div>
          <div class="form-group">
            <label>用户角色</label>
            <input type="text" :value="currentUser.role === 'admin' ? '管理员' : '普通用户'" disabled>
          </div>
          <button type="submit" class="btn btn-primary">保存修改</button>
        </form>

        <hr style="margin: 32px 0; border: none; border-top: 1px solid #eee;">

        <h3 style="margin-bottom: 16px;">修改密码</h3>
        <form @submit.prevent="handleChangePassword">
          <div class="form-group">
            <label>原密码</label>
            <input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码">
          </div>
          <div class="form-group">
            <label>新密码</label>
            <input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码（至少6位）">
          </div>
          <div class="form-group">
            <label>确认新密码</label>
            <input v-model="passwordForm.confirmNewPassword" type="password" placeholder="再次输入新密码">
          </div>
          <button type="submit" class="btn btn-secondary">修改密码</button>
        </form>
      </div>

      <!-- 我的技能 -->
      <div id="tab-my-skills" class="card tab-content" :class="{ active: activeTab === 'my-skills' }">
        <div style="margin-bottom: 20px;">
          <button class="btn btn-primary" @click="openAddSkillModal">+ 新增技能</button>
        </div>
        <div v-if="mySkills.length === 0" class="empty-state">
          <div class="empty-state-icon">📝</div>
          <div class="empty-state-text">您还没有上传任何技能</div>
        </div>
        <div v-else class="table-responsive">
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
              <tr v-for="skill in mySkills" :key="skill.id">
                <td>{{ skill.name }}</td>
                <td>{{ skill.categoryName }}</td>
                <td><span :class="getStatusBadgeClass(skill.status)">{{ getStatusText(skill.status) }}</span></td>
                <td>{{ skill.downloadCount || 0 }}</td>
                <td>
                  <div class="btn-group">
                    <button class="btn btn-sm btn-secondary" @click="openEditSkillModal(skill)">编辑</button>
                    <button class="btn btn-sm btn-danger" @click="confirmDeleteSkill(skill.id)">删除</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 我的收藏 -->
      <div id="tab-my-favorites" class="card tab-content" :class="{ active: activeTab === 'my-favorites' }">
        <div v-if="myFavorites.length === 0" class="empty-state">
          <div class="empty-state-icon">🤍</div>
          <div class="empty-state-text">您还没有收藏任何技能</div>
        </div>
        <div v-else class="grid">
          <SkillCard
            v-for="skill in myFavorites"
            :key="skill.id"
            :skill="skill"
            @click="viewDetail(skill.id)"
          />
        </div>
      </div>

      <!-- 技能审核 (仅管理员) -->
      <template v-if="isAdmin">
        <div id="tab-review" class="card tab-content" :class="{ active: activeTab === 'review' }">
          <div v-if="pendingSkills.length === 0" class="empty-state">
            <div class="empty-state-icon">✅</div>
            <div class="empty-state-text">当前没有待审核的技能</div>
          </div>
          <div v-else class="table-responsive">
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
                <tr v-for="skill in pendingSkills" :key="skill.id">
                  <td>{{ skill.name }}</td>
                  <td>{{ skill.categoryName }}</td>
                  <td>{{ skill.authorName }}</td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-success" @click="approveSkill(skill.id)">通过</button>
                      <button class="btn btn-sm btn-danger" @click="rejectSkill(skill.id)">拒绝</button>
                      <button class="btn btn-sm btn-secondary" @click="viewDetail(skill.id)">查看</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 分类管理 (仅管理员) -->
        <div id="tab-categories" class="card tab-content" :class="{ active: activeTab === 'categories' }">
          <div style="margin-bottom: 20px;">
            <button class="btn btn-primary" @click="openAddCategoryModal">+ 新增分类</button>
          </div>
          <div v-if="categories.length === 0" class="empty-state">
            <div class="empty-state-text">暂无分类，请添加分类</div>
          </div>
          <div v-else class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>分类名称</th>
                  <th>描述</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cat in categories" :key="cat.id">
                  <td><strong>{{ cat.name }}</strong></td>
                  <td>{{ cat.description || '-' }}</td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="openEditCategoryModal(cat)">编辑</button>
                      <button class="btn btn-sm btn-danger" @click="confirmDeleteCategory(cat.id)">删除</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- 技能新增/编辑模态框 -->
      <div v-if="skillModalVisible" class="modal-overlay" @click.self="closeSkillModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ skillModalTitle }}</h3>
            <button class="modal-close" @click="closeSkillModal">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>技能名称 *</label>
              <input v-model="skillForm.name" type="text" placeholder="请输入技能名称">
            </div>
            <div class="form-group">
              <label>分类 *</label>
              <select v-model="skillForm.categoryId">
                <option value="">请选择分类</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>技能描述 *</label>
              <textarea v-model="skillForm.description" placeholder="描述您的技能功能和特点"></textarea>
            </div>
            <div class="form-group">
              <label>技能压缩包</label>
              <input type="file" accept=".zip,.rar,.7z">
              <div class="form-hint">纯静态演示，实际文件上传功能需要后端支持</div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="closeSkillModal">取消</button>
            <button class="btn btn-primary" @click="saveSkill">保存</button>
          </div>
        </div>
      </div>

      <!-- 分类新增/编辑模态框 -->
      <div v-if="categoryModalVisible" class="modal-overlay" @click.self="closeCategoryModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ categoryModalTitle }}</h3>
            <button class="modal-close" @click="closeCategoryModal">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>分类名称 *</label>
              <input v-model="categoryForm.name" type="text" placeholder="请输入分类名称">
            </div>
            <div class="form-group">
              <label>分类描述</label>
              <textarea v-model="categoryForm.description" placeholder="描述这个分类"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="closeCategoryModal">取消</button>
            <button class="btn btn-primary" @click="saveCategory">保存</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import SkillCard from '../components/SkillCard.vue'

export default {
  name: 'Profile',
  components: {
    SkillCard
  },
  setup() {
    const store = useStore()
    const activeTab = ref('profile')
    const currentUser = computed(() => store.getters.currentUser)
    const isAdmin = computed(() => store.getters.isAdmin)
    const categories = computed(() => store.state.categories)
    const mySkills = computed(() => store.getters.mySkills)
    const myFavorites = computed(() => store.getters.myFavorites)
    const pendingSkills = computed(() => store.getters.pendingSkills)

    // 个人资料表单
    const profileForm = ref({
      nickname: currentUser.value.nickname || '',
      email: currentUser.value.email || ''
    })

    // 密码表单
    const passwordForm = ref({
      oldPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    })

    // 技能模态框
    const skillModalVisible = ref(false)
    const skillForm = ref({
      id: null,
      name: '',
      description: '',
      categoryId: ''
    })
    const skillModalTitle = computed(() => skillForm.value.id ? '编辑技能' : '新增技能')

    // 分类模态框
    const categoryModalVisible = ref(false)
    const categoryForm = ref({
      id: null,
      name: '',
      description: ''
    })
    const categoryModalTitle = computed(() => categoryForm.value.id ? '编辑分类' : '新增分类')

    const handleUpdateProfile = async () => {
      const result = await store.dispatch('updateProfile', {
        nickname: profileForm.value.nickname,
        email: profileForm.value.email
      })
      alert(result.message)
    }

    const handleChangePassword = async () => {
      if (passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword) {
        alert('两次输入的新密码不一致')
        return
      }
      const result = await store.dispatch('changePassword', {
        oldPassword: passwordForm.value.oldPassword,
        newPassword: passwordForm.value.newPassword
      })
      alert(result.message)
      if (result.success) {
        passwordForm.value = { oldPassword: '', newPassword: '', confirmNewPassword: '' }
      }
    }

    const handleLogout = async () => {
      await store.dispatch('logout')
      window.appNavigate('home')
    }

    const viewDetail = (id) => {
      window.appNavigate('skill-detail', { id })
    }

    // 技能操作
    const openAddSkillModal = () => {
      skillForm.value = { id: null, name: '', description: '', categoryId: '' }
      skillModalVisible.value = true
    }

    const openEditSkillModal = (skill) => {
      skillForm.value = {
        id: skill.id,
        name: skill.name,
        description: skill.description,
        categoryId: skill.categoryId
      }
      skillModalVisible.value = true
    }

    const closeSkillModal = () => {
      skillModalVisible.value = false
    }

    const saveSkill = async () => {
      if (!skillForm.value.name || !skillForm.value.description || !skillForm.value.categoryId) {
        alert('请填写必填项（名称、描述、分类）')
        return
      }
      let result
      if (skillForm.value.id) {
        result = await store.dispatch('updateSkill', {
          id: skillForm.value.id,
          data: {
            name: skillForm.value.name,
            description: skillForm.value.description,
            categoryId: skillForm.value.categoryId
          }
        })
      } else {
        result = await store.dispatch('addSkill', {
          name: skillForm.value.name,
          description: skillForm.value.description,
          categoryId: skillForm.value.categoryId
        })
      }
      alert(result.message)
      if (result.success) {
        closeSkillModal()
      }
    }

    const confirmDeleteSkill = (id) => {
      if (!confirm('确定要删除这个技能吗？')) return
      store.dispatch('deleteSkill', id).then(result => {
        alert(result.message)
      })
    }

    // 审核操作
    const approveSkill = async (id) => {
      const result = await store.dispatch('reviewSkill', { id, status: 'approved' })
      alert(result.message)
    }

    const rejectSkill = async (id) => {
      const reason = prompt('请输入拒绝原因：')
      if (reason === null) return
      await store.dispatch('reviewSkill', { id, status: 'rejected', rejectReason: reason })
    }

    // 分类操作
    const openAddCategoryModal = () => {
      categoryForm.value = { id: null, name: '', description: '' }
      categoryModalVisible.value = true
    }

    const openEditCategoryModal = (cat) => {
      categoryForm.value = {
        id: cat.id,
        name: cat.name,
        description: cat.description || ''
      }
      categoryModalVisible.value = true
    }

    const closeCategoryModal = () => {
      categoryModalVisible.value = false
    }

    const saveCategory = async () => {
      if (!categoryForm.value.name) {
        alert('请输入分类名称')
        return
      }
      let result
      if (categoryForm.value.id) {
        result = await store.dispatch('updateCategory', {
          id: categoryForm.value.id,
          name: categoryForm.value.name,
          description: categoryForm.value.description
        })
      } else {
        result = await store.dispatch('addCategory', {
          name: categoryForm.value.name,
          description: categoryForm.value.description
        })
      }
      alert(result.message)
      if (result.success) {
        closeCategoryModal()
      }
    }

    const confirmDeleteCategory = (id) => {
      if (!confirm('确定要删除这个分类吗？')) return
      store.dispatch('deleteCategory', id).then(result => {
        alert(result.message)
      })
    }

    const getStatusBadgeClass = (status) => {
      const map = {
        pending: 'badge badge-pending',
        approved: 'badge badge-approved',
        rejected: 'badge badge-rejected'
      }
      return map[status] || ''
    }

    const getStatusText = (status) => {
      const map = {
        pending: '待审核',
        approved: '已通过',
        rejected: '已拒绝'
      }
      return map[status] || status
    }

    return {
      activeTab,
      currentUser,
      isAdmin,
      categories,
      mySkills,
      myFavorites,
      pendingSkills,
      profileForm,
      passwordForm,
      skillModalVisible,
      skillForm,
      skillModalTitle,
      categoryModalVisible,
      categoryForm,
      categoryModalTitle,
      handleUpdateProfile,
      handleChangePassword,
      handleLogout,
      viewDetail,
      openAddSkillModal,
      openEditSkillModal,
      closeSkillModal,
      saveSkill,
      confirmDeleteSkill,
      approveSkill,
      rejectSkill,
      openAddCategoryModal,
      openEditCategoryModal,
      closeCategoryModal,
      saveCategory,
      confirmDeleteCategory,
      getStatusBadgeClass,
      getStatusText
    }
  }
}
</script>
