<template>
  <div id="app">
    <nav class="navbar">
      <div class="container">
        <div class="navbar-brand">
          <h1 @click="navigate('home')" style="cursor: pointer;">OpenClaw Skills</h1>
        </div>
        <div class="navbar-menu" :class="{ 'mobile-open': mobileMenuOpen }" id="mainMenu">
          <template v-if="isLoggedIn">
            <a class="nav-link" @click="navigate('home')">首页</a>
            <a class="nav-link" @click="handleLogout">退出登录</a>
          </template>
          <template v-else>
            <a class="nav-link" @click="navigate('login')">登录</a>
          </template>
        </div>
        <button class="menu-toggle" @click="toggleMobileMenu">☰</button>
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
  </div>
</template>

<script>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'App',
  setup() {
    const router = useRouter()
    const store = useStore()
    const mobileMenuOpen = ref(false)

    const isLoggedIn = computed(() => store.getters.isLoggedIn)

    const navigate = (page, params = {}) => {
      router.push({ name: page, params })
      mobileMenuOpen.value = false
      window.scrollTo(0, 0)
    }

    const toggleMobileMenu = () => {
      mobileMenuOpen.value = !mobileMenuOpen.value
    }

    const handleLogout = () => {
      store.dispatch('logout')
      router.push({ name: 'home' })
    }

    return {
      isLoggedIn,
      mobileMenuOpen,
      navigate,
      toggleMobileMenu,
      handleLogout
    }
  }
}
</script>
