<template>
  <div class="auth-container">
    <div class="card">
      <h2 class="auth-title">用户注册</h2>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>用户名 *</label>
          <input v-model="form.username" type="text" placeholder="请输入用户名">
        </div>
        <div class="form-group">
          <label>昵称 *</label>
          <input v-model="form.nickname" type="text" placeholder="请输入显示昵称">
        </div>
        <div class="form-group">
          <label>密码 *</label>
          <input v-model="form.password" type="password" placeholder="密码至少6位">
        </div>
        <div class="form-group">
          <label>确认密码 *</label>
          <input v-model="form.confirmPassword" type="password" placeholder="再次输入密码">
        </div>
        <div class="form-group">
          <label>邮箱 (可选)</label>
          <input v-model="form.email" type="email" placeholder="请输入邮箱">
        </div>
        <button type="submit" class="btn btn-primary btn-block">注册</button>
      </form>
      <div class="auth-footer">
        已有账号？
        <a @click="goLogin" style="cursor: pointer; color: var(--primary-color);">立即登录</a>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'Register',
  setup() {
    const router = useRouter()
    const store = useStore()
    const form = ref({
      username: '',
      nickname: '',
      password: '',
      confirmPassword: '',
      email: ''
    })

    const handleRegister = async () => {
      if (!form.value.username || !form.value.nickname || !form.value.password) {
        alert('请填写必填项')
        return
      }
      if (form.value.password !== form.value.confirmPassword) {
        alert('两次输入的密码不一致')
        return
      }
      if (form.value.password.length < 6) {
        alert('密码长度至少6位')
        return
      }

      const result = await store.dispatch('register', {
        username: form.value.username,
        password: form.value.password,
        nickname: form.value.nickname,
        email: form.value.email
      })

      if (result.success) {
        alert(result.message)
        router.push({ name: 'login' })
      } else {
        alert(result.message)
      }
    }

    const goLogin = () => {
      router.push({ name: 'login' })
    }

    return {
      form,
      handleRegister,
      goLogin
    }
  }
}
</script>
