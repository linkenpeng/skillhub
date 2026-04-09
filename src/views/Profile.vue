<template>
  <div class="profile-layout">
    <ProfileSidebar :active-tab="activeTab" />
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
              <label>标签</label>
              <input v-model="skillForm.tags" type="text" placeholder="多个标签用逗号分隔，例如：工具,搜索,开源">
              <div class="form-hint">多个标签使用英文逗号 , 分隔，建议填写 2-5 个标签</div>
            </div>
            <div class="form-group">
              <label>技能描述 *</label>
              <textarea v-model="skillForm.description" placeholder="描述您的技能功能和特点"></textarea>
            </div>
            <div class="form-group">
              <label>技能压缩包</label>
              <input
                type="file"
                accept=".zip,.rar,.7z,.tar.gz"
                ref="zipFileInput"
                @change="handleFileChange"
              >
              <div class="form-hint">支持 .zip .rar .tar.gz，最大 50MB</div>
              <div v-if="currentFileName" style="margin-top: 8px; font-size: 14px; color: var(--text-secondary);">
                已选择：{{ currentFileName }}
              </div>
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
import { ref, computed, watch, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import SkillCard from '../components/SkillCard.vue'
import ProfileSidebar from '../components/ProfileSidebar.vue'

export default {
  name: 'Profile',
  components: {
    SkillCard,
    ProfileSidebar
  },
  props: {
    tab: {
      type: String,
      default: 'profile'
    }
  },
  setup(props) {
    const router = useRouter()
    const route = useRoute()
    const store = useStore()
    const activeTab = ref(props.tab || 'profile')
    const currentUser = computed(() => store.getters.currentUser)
    const isAdmin = computed(() => store.getters.isAdmin)
    const categories = computed(() => store.state.categories)
    const mySkills = computed(() => store.getters.mySkills)
    const myFavorites = computed(() => store.getters.myFavorites)
    const pendingSkills = computed(() => store.getters.pendingSkills)

    // 个人资料表单
    const profileForm = ref({
      nickname: '',
      email: ''
    })

    // 技能模态框
    const skillModalVisible = ref(false)
    const skillForm = ref({
      id: null,
      name: '',
      description: '',
      categoryId: '',
      tags: ''
    })
    const currentFileName = ref('')
    const selectedFile = ref(null)
    const skillModalTitle = computed(() => skillForm.value.id ? '编辑技能' : '新增技能')

    // 分类模态框
    const categoryModalVisible = ref(false)
    const categoryForm = ref({
      id: null,
      name: '',
      description: ''
    })
    const categoryModalTitle = computed(() => categoryForm.value.id ? '编辑分类' : '新增分类')

    // 初始化表单
    onMounted(() => {
      if (currentUser.value) {
        profileForm.value = {
          nickname: currentUser.value.nickname || '',
          email: currentUser.value.email || ''
        }
      }
      // 加载数据
      if (store.state.categories.length === 0) {
        store.dispatch('fetchCategories')
      }
    })

    // 监听路由参数变化
    watch(() => route.params.tab, (newTab) => {
      if (newTab) {
        activeTab.value = newTab
      }
    })

    // 监听当前用户更新表单
    watch(currentUser, () => {
      if (currentUser.value) {
        profileForm.value = {
          nickname: currentUser.value.nickname || '',
          email: currentUser.value.email || ''
        }
      }
    })

    const navigateToTab = (tab) => {
      router.push({ name: 'profile-tab', params: { tab } })
    }

    const handleUpdateProfile = async () => {
      const result = await store.dispatch('updateProfile', {
        nickname: profileForm.value.nickname,
        email: profileForm.value.email
      })
      alert(result.message)
    }

    const handleLogout = async () => {
      await store.dispatch('logout')
      router.push({ name: 'home' })
    }

    const viewDetail = (id) => {
      router.push({ name: 'skill-detail', params: { id } })
    }

    // 文件选择
    const handleFileChange = (event) => {
      const file = event.target.files[0]
      if (file) {
        selectedFile.value = file
        currentFileName.value = file.name
      }
    }

    // 技能操作
    const openAddSkillModal = () => {
      skillForm.value = { id: null, name: '', description: '', categoryId: '', tags: '' }
      selectedFile.value = null
      currentFileName.value = ''
      skillModalVisible.value = true
    }

    const openEditSkillModal = (skill) => {
      skillForm.value = {
        id: skill.id,
        name: skill.name,
        description: skill.description,
        categoryId: skill.categoryId,
        tags: skill.tags || ''
      }
      selectedFile.value = null
      currentFileName.value = ''
      skillModalVisible.value = true
    }

    const closeSkillModal = () => {
      skillModalVisible.value = false
      selectedFile.value = null
      currentFileName.value = ''
    }

    const saveSkill = async () => {
      if (!skillForm.value.name || !skillForm.value.description || !skillForm.value.categoryId) {
        alert('请填写必填项（名称、描述、分类）')
        return
      }

      // 获取分类名称
      const category = categories.value.find(c => c.id === skillForm.value.categoryId)

      const formData = new FormData()
      formData.append('name', skillForm.value.name)
      formData.append('description', skillForm.value.description)
      formData.append('categoryId', skillForm.value.categoryId)
      formData.append('categoryName', category ? category.name : '')
      formData.append('tags', skillForm.value.tags || '')

      if (selectedFile.value) {
        formData.append('zipFile', selectedFile.value)
      }

      let result
      if (skillForm.value.id) {
        result = await store.dispatch('updateSkill', {
          id: skillForm.value.id,
          data: {
            name: skillForm.value.name,
            description: skillForm.value.description,
            categoryId: skillForm.value.categoryId,
            categoryName: category ? category.name : '',
            tags: skillForm.value.tags || ''
          }
        })
      } else {
        result = await store.dispatch('createSkill', formData)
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
      skillModalVisible,
      skillForm,
      skillModalTitle,
      categoryModalVisible,
      categoryForm,
      categoryModalTitle,
      currentFileName,
      navigateToTab,
      handleUpdateProfile,
      handleLogout,
      viewDetail,
      handleFileChange,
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
