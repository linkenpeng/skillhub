<template>
  <div id="app">
    <nav class="navbar">
      <div class="container">
        <div class="navbar-brand">
          <h1 @click="navigate('home')" style="cursor: pointer;">OpenClaw Skills</h1>
        </div>
        <div class="navbar-menu" :class="{ 'mobile-open': mobileMenuOpen }" id="mainMenu">
          <a class="nav-link" @click="navigate('home')">首页</a>
          <template v-if="isLoggedIn">
            <a class="nav-link" @click="navigate('profile')">个人中心</a>
            <a class="nav-link" @click="handleLogout">退出登录</a>
          </template>
          <template v-else>
            <a class="nav-link" @click="navigate('login')">登录</a>
            <a class="nav-link" @click="navigate('register')">注册</a>
          </template>
        </div>
        <button class="menu-toggle" @click="toggleMobileMenu">☰</button>
      </div>
    </nav>

    <main class="container main-content">
      <Home v-if="currentPage === 'home'" />
      <Login v-else-if="currentPage === 'login'" />
      <Register v-else-if="currentPage === 'register'" />
      <Profile v-else-if="currentPage === 'profile'" />
      <SkillDetail v-else-if="currentPage === 'skill-detail'" :skill-id="currentParams.id" />
    </main>

    <footer class="footer">
      <div class="container">
        <p>&copy; 2026 OpenClaw Skills Hub. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'

import Home from './views/Home.vue'
import Login from './views/Login.vue'
import Register from './views/Register.vue'
import Profile from './views/Profile.vue'
import SkillDetail from './views/SkillDetail.vue'

export default {
  name: 'App',
  components: {
    Home,
    Login,
    Register,
    Profile,
    SkillDetail
  },
  data() {
    return {
      currentPage: 'home',
      currentParams: {},
      mobileMenuOpen: false
    }
  },
  setup() {
    const store = useStore()
    const isLoggedIn = computed(() => store.getters.isLoggedIn)
    return {
      isLoggedIn,
      store
    }
  },
  methods: {
    navigate(page, params = {}) {
      this.currentPage = page
      this.currentParams = params
      this.mobileMenuOpen = false
      window.scrollTo(0, 0)
    },
    toggleMobileMenu() {
      this.mobileMenuOpen = !this.mobileMenuOpen
    },
    handleLogout() {
      this.store.dispatch('logout')
      this.navigate('home')
    }
  },
  created() {
    window.appNavigate = this.navigate
  }
}
</script>
