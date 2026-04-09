<template>
  <div>
    <div class="card author-card">
      <div class="author-header">
        <h1 class="author-name">{{ author ? author.nickname || author.username : '加载中...' }}</h1>
        <div class="author-role">
          <span :class="['role-badge', author && author.role === 'admin' ? 'role-admin' : 'role-user']">
            {{ author?.role === 'admin' ? '管理员' : '普通用户' }}
          </span>
        </div>
      </div>
      <div v-if="author" class="author-stats">
        <div class="stat-item">
          <div class="stat-number">{{ stats.totalSkills }}</div>
          <div class="stat-label">发布技能</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ stats.totalDownloads }}</div>
          <div class="stat-label">总下载量</div>
        </div>
      </div>
      <div v-if="author && author.email" class="author-email">
        📧 {{ author.email }}
      </div>
      <div class="back-link">
        <button class="btn btn-outline" @click="goHome">返回首页</button>
      </div>
    </div>

    <div v-if="skills.length > 0" class="skills-section">
      <h2 class="section-title">该作者发布的技能</h2>
      <div class="grid">
        <SkillCard
          v-for="skill in skills"
          :key="skill.id"
          :skill="skill"
          @click="goToSkill(skill.id)"
        />
      </div>
    </div>

    <div v-else class="card">
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <div class="empty-state-text">该作者还没有发布任何公开技能</div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { skills } from '../api/index.js'
import SkillCard from '../components/SkillCard.vue'

export default {
  name: 'AuthorPage',
  components: {
    SkillCard
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const authorId = route.params.authorId
    const author = ref(null)
    const skillsList = ref([])
    const stats = ref({
      totalSkills: 0,
      totalDownloads: 0
    })
    const loading = ref(true)

    const skills = computed(() => skillsList.value)

    onMounted(async () => {
      try {
        const res = await skills.getAuthor(authorId)
        author.value = res.author
        stats.value = res.stats
        skillsList.value = res.skills
      } catch (e) {
        console.error('加载作者信息失败', e)
        alert(e.message)
      } finally {
        loading.value = false
      }
    })

    const goHome = () => {
      router.push({ name: 'home' })
    }

    const goToSkill = (skillId) => {
      router.push({ name: 'skill', id: skillId })
    }

    return {
      author,
      stats,
      skills,
      goHome,
      goToSkill
    }
  }
}
</script>

<style scoped>
.author-card {
  margin-bottom: 24px;
}

.author-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.author-name {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.author-stats {
  display: flex;
  gap: 32px;
  margin-bottom: 16px;
  padding: 16px 0;
  border-top: 1px solid var(--border-color-light);
  border-bottom: 1px solid var(--border-color-light);
}

.stat-item {
  text-align: center;
  min-width: 100px;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: var(--primary-color);
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.author-email {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 16px;
}

.back-link {
  margin-top: 8px;
}

.skills-section {
  margin-top: 24px;
}
</style>
