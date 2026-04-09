import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Profile from '../views/Profile.vue'
import ChangePassword from '../views/ChangePassword.vue'
import SkillDetail from '../views/SkillDetail.vue'
import Author from '../views/Author.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  {
    path: '/register',
    name: 'register',
    component: Register
  },
  {
    path: '/profile',
    name: 'profile',
    component: Profile
  },
  {
    path: '/profile/:tab',
    name: 'profile-tab',
    component: Profile,
    props: route => ({ tab: route.params.tab })
  },
  {
    path: '/profile/change-password',
    name: 'change-password',
    component: ChangePassword
  },
  {
    path: '/skill/:id',
    name: 'skill-detail',
    component: SkillDetail,
    props: route => ({ skillId: route.params.id })
  },
  {
    path: '/author/:authorId',
    name: 'author',
    component: Author
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
