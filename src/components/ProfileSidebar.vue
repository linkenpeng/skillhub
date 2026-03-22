<template>
  <div class="profile-sidebar">
    <div class="profile-user-info">
      <div class="profile-user-name">{{ currentUser.nickname || currentUser.username }}</div>
      <div class="profile-user-role">{{ currentUser.role === 'admin' ? '管理员' : '普通用户' }}</div>
    </div>
    <div class="profile-sidebar-menu">
      <button
        class="sidebar-link"
        :class="{ active: activeTab === 'profile' }"
        @click="navigateToTab('profile')"
      >
        👤 个人资料
      </button>
      <button
        class="sidebar-link"
        :class="{ active: activeTab === 'my-skills' }"
        @click="navigateToTab('my-skills')"
      >
        📝 我的技能
      </button>
      <button
        class="sidebar-link"
        :class="{ active: activeTab === 'my-favorites' }"
        @click="navigateToTab('my-favorites')"
      >
        🤍 我的收藏
      </button>
      <button
        class="sidebar-link"
        :class="{ active: activeTab === 'change-password' }"
        @click="navigateToChangePassword"
      >
        🔒 修改密码
      </button>
      <template v-if="isAdmin">
        <button
          class="sidebar-link"
          :class="{ active: activeTab === 'review' }"
          @click="navigateToTab('review')"
        >
          🔍 技能审核
        </button>
        <button
          class="sidebar-link"
          :class="{ active: activeTab === 'categories' }"
          @click="navigateToTab('categories')"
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
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'ProfileSidebar',
  props: {
    activeTab: {
      type: String,
      default: 'profile'
    }
  },
  setup(props) {
    const router = useRouter()
    const store = useStore()
    const currentUser = computed(() => store.getters.currentUser)
    const isAdmin = computed(() => store.getters.isAdmin)

    const navigateToTab = (tab) => {
      router.push({ name: 'profile-tab', params: { tab } })
    }

    const navigateToChangePassword = () => {
      router.push({ name: 'change-password' })
    }

    const handleLogout = async () => {
      await store.dispatch('logout')
      router.push({ name: 'home' })
    }

    return {
      activeTab: computed(() => props.activeTab),
      currentUser,
      isAdmin,
      navigateToTab,
      navigateToChangePassword,
      handleLogout
    }
  }
}
</script>
