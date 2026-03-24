<template>
  <div id="app">
    <nav class="navbar">
      <div class="container">
        <div class="navbar-brand">
          <h1 @click="navigate('home')" style="cursor: pointer;">OpenClaw Skills</h1>
        </div>
        <div class="navbar-right">
          <div class="navbar-menu" id="mainMenu">
            <template v-if="isLoggedIn">
              <a class="nav-link" @click="navigate('home')">首页</a>
              <a class="nav-link" @click="navigate('profile')">个人中心</a>
              <a class="nav-link" @click="handleLogout">退出登录</a>
            </template>
            <template v-else>
              <a class="nav-link" @click="navigate('login')">登录</a>
            </template>
          </div>
          <button class="theme-toggle" @click="toggleTheme" title="切换主题">{{ isDarkMode ? '☀️' : '🌙' }}</button>
        </div>
      </div>
    </nav>

    <main class="container main-content">
      <router-view />
    </main>

    <footer class="footer">
      <div class="container">
        <p>&copy; 2026 OpenClaw Skills Hub. All rights reserved.</p>
      </div>
    </footer>

    <Toast />
  </div>
</template>

<script>
import { computed, ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import Toast from './components/Toast.vue'

export default {
  name: 'App',
  components: {
    Toast
  },
  setup() {
    const router = useRouter()
    const store = useStore()

    const isLoggedIn = computed(() => store.getters.isLoggedIn)
    const isDarkMode = computed(() => store.getters.isDarkMode)

    const navigate = (page, params = {}) => {
      router.push({ name: page, params })
      window.scrollTo(0, 0)
    }

    const handleLogout = () => {
      store.dispatch('logout')
      router.push({ name: 'home' })
    }

    const toggleTheme = () => {
      store.dispatch('toggleTheme')
    }

    // 初始化时同步主题
    onMounted(() => {
      const theme = store.state.theme
      if (theme === 'dark') {
        document.documentElement.classList.add('dark-mode')
      }
    })

    return {
      isLoggedIn,
      isDarkMode,
      navigate,
      handleLogout,
      toggleTheme
    }
  }
}
</script>
