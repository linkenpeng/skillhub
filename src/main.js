import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './assets/css/style.css'

// 初始化主题
if (store.state.theme === 'dark') {
  document.documentElement.classList.add('dark-mode')
}

const app = createApp(App)
app.use(router).use(store).mount('#app')

// 如果有token，加载初始数据
if (store.state.token) {
  store.dispatch('fetchCurrentUser')
}

// 预加载分类数据
store.dispatch('fetchCategories')
// 预加载技能列表
store.dispatch('fetchSkills')
