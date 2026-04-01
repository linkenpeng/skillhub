<template>
  <div v-if="skill" class="card">
    <div class="skill-detail-header">
      <div>
        <h1 class="skill-detail-title">{{ skill.name }}</h1>
        <span class="skill-category">{{ skill.categoryName }}</span>
        <span :class="getStatusBadgeClass(skill.status)">{{ getStatusText(skill.status) }}</span>
      </div>
      <button
        v-if="isLoggedIn"
        class="btn"
        :class="isFavorite ? 'btn-secondary' : 'btn-outline'"
        @click="toggleFavorite"
      >
        {{ isFavorite ? '❤️ 已收藏' : '🤍 收藏' }}
      </button>
    </div>

    <div class="skill-detail-meta">
      <span>👤 作者：{{ skill.authorName }}</span>
      <span>⬇️ 下载：{{ skill.downloadCount || 0 }}</span>
      <span>❤️ 收藏：{{ skill.favoriteCount || 0 }}</span>
      <span>📅 创建：{{ formatDate(skill.createdAt) }}</span>
    </div>

    <div class="skill-detail-description">
      {{ skill.description }}
    </div>

    <div v-if="skill.status === 'rejected' && skill.rejectReason" class="alert alert-error">
      <strong>拒绝原因：</strong>{{ skill.rejectReason }}
    </div>

    <div class="skill-detail-info">
      <h4>📦 下载信息</h4>
      <p>文件名：{{ skill.zipFile }}</p>
      <button class="btn btn-primary" @click="handleDownload" :disabled="!skill.zipFile">点击下载</button>
      <p v-if="!skill.zipFile" style="margin-top: 12px; font-size: 14px; color: var(--text-secondary);">
        未上传压缩包文件
      </p>
    </div>

    <div class="skill-detail-info">
      <h4>🔗 分享链接</h4>
      <p style="margin-bottom: 12px;">复制以下链接分享给他人，打开直接查看此技能：</p>
      <div style="display: flex; gap: 8px;">
        <input type="text" :value="shareUrl" readonly class="form-control" style="flex: 1;" />
        <button class="btn btn-secondary" @click="copyShareLink">
          {{ copyText }}
        </button>
      </div>
    </div>

    <div style="margin-top: 24px;">
      <button class="btn btn-outline" @click="goHome">返回首页</button>
    </div>
  </div>
  <div v-else class="card">
    <div class="alert alert-error">技能不存在</div>
    <button class="btn btn-primary" style="margin-top: 20px;" @click="goHome">返回首页</button>
  </div>
</template>

<script>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { skills } from '../api/index.js'

export default {
  name: 'SkillDetail',
  props: {
    'skillId': {
      type: String,
      required: true
    }
  },
  setup(props) {
    const router = useRouter()
    const store = useStore()
    const skill = ref(null)
    const isLoggedIn = computed(() => store.getters.isLoggedIn)
    const isFavorite = computed(() => {
      if (!isLoggedIn.value) return false
      return store.getters.isFavorite(props.skillId)
    })
    const copyText = ref('复制链接')
    const shareUrl = ref('')

    onMounted(async () => {
      // 先从store找，找不到再从API加载
      skill.value = store.state.skills.find(s => s.id === props.skillId)
      if (!skill.value) {
        try {
          const res = await skills.detail(props.skillId)
          skill.value = res.skill
        } catch (e) {
          console.error('加载技能失败', e)
        }
      }
      // 生成分享链接
      shareUrl.value = window.location.origin + window.location.pathname + '#/skill/' + props.skillId
    })

    const toggleFavorite = async () => {
      await store.dispatch('toggleFavorite', props.skillId)
    }

    const handleDownload = async () => {
      if (skill.value.zipFile) {
        // 记录下载次数
        await store.dispatch('recordDownload', props.skillId)
        // 创建隐藏的a标签触发下载
        const link = document.createElement('a')
        link.href = '/uploads/' + skill.value.zipFile
        link.download = skill.value.zipFile
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    }

    const goHome = () => {
      router.push({ name: 'home' })
    }

    const formatDate = (dateStr) => {
      return new Date(dateStr).toLocaleDateString()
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

    const copyShareLink = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl.value)
        copyText.value = '已复制!'
        setTimeout(() => {
          copyText.value = '复制链接'
        }, 2000)
      } catch (e) {
        // 降级方案
        const input = document.createElement('input')
        input.value = shareUrl.value
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        copyText.value = '已复制!'
        setTimeout(() => {
          copyText.value = '复制链接'
        }, 2000)
      }
    }

    return {
      skill,
      isLoggedIn,
      isFavorite,
      shareUrl,
      copyText,
      toggleFavorite,
      goHome,
      formatDate,
      getStatusBadgeClass,
      getStatusText,
      copyShareLink,
      handleDownload
    }
  }
}
</script>
