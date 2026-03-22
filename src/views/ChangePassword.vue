<template>
  <div class="profile-layout">
    <ProfileSidebar active-tab="change-password" />
    <div class="profile-content">
      <div class="card">
        <h2 class="auth-title">修改密码</h2>
        <form @submit.prevent="handleChangePassword">
          <div class="form-group">
            <label>原密码 *</label>
            <input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码">
          </div>
          <div class="form-group">
            <label>新密码 *</label>
            <input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码（至少6位）">
          </div>
          <div class="form-group">
            <label>确认新密码 *</label>
            <input v-model="passwordForm.confirmNewPassword" type="password" placeholder="再次输入新密码">
          </div>
          <div class="btn-group">
            <button type="button" class="btn btn-outline" @click="goBack">返回</button>
            <button type="submit" class="btn btn-primary">确认修改</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import ProfileSidebar from '../components/ProfileSidebar.vue'

export default {
  name: 'ChangePassword',
  components: {
    ProfileSidebar
  },
  setup() {
    const router = useRouter()
    const store = useStore()
    const passwordForm = ref({
      oldPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    })

    const handleChangePassword = async () => {
      if (passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword) {
        alert('两次输入的新密码不一致')
        return
      }
      if (passwordForm.value.newPassword.length < 6) {
        alert('密码长度至少6位')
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

    const goBack = () => {
      router.push({ name: 'profile' })
    }

    return {
      passwordForm,
      handleChangePassword,
      goBack
    }
  }
}
</script>
