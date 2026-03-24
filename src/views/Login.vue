<template>
  <div class="auth-container">
    <div class="card">
      <h2 class="auth-title">用户登录</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>用户名</label>
          <input v-model="form.username" type="text" placeholder="请输入用户名">
        </div>
        <div class="form-group">
          <label>密码</label>
          <input v-model="form.password" type="password" placeholder="请输入密码">
          <div v-if="errorMessage" class="form-error">{{ errorMessage }}</div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">登录</button>
      </form>
      <div class="auth-footer">
        还没有账号？
        <a @click="goRegister" style="cursor: pointer; color: var(--primary-color);">立即注册</a>
      </div>
    </div>
    <div class="card" style="margin-top: 20px;">
      <h3 style="margin-bottom: 12px; font-size: 16px;">演示账号</h3>
      <ul style="margin-left: 20px; color: var(--text-secondary);">
        <li><strong>管理员：</strong>admin / 123456</li>
        <li><strong>普通用户：</strong>demo / 123456</li>
      </ul>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { toast } from '../components/Toast.vue'

export default {
  name: 'Login',
  setup() {
    const router = useRouter()
    const store = useStore()
    const errorMessage = ref('')
    const form = ref({
      username: '',
      password: ''
    })

    const handleLogin = async () => {
      errorMessage.value = ''
      const result = await store.dispatch('login', {
        username: form.value.username,
        password: form.value.password
      })
      if (result.success) {
        toast.success('登录成功')
        router.push({ name: 'profile' })
      } else {
        errorMessage.value = result.message
        toast.error(result.message)
      }
    }

    const goRegister = () => {
      router.push({ name: 'register' })
    }

    return {
      form,
      errorMessage,
      handleLogin,
      goRegister
    }
  }
}
</script>
