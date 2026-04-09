<template>
  <div class="home-layout">
    <div class="main-section">
      <div class="card skills-container">
        <h2 class="section-title">技能中心</h2>
        <div class="search-box">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索技能名称、描述、标签..."
            @input="filterSkills"
          >
          <span class="search-icon">🔍</span>
        </div>

        <!-- 分类平铺展示 -->
        <div>
          <label style="display: block; margin-bottom: 10px; font-weight: 500; color: var(--text-primary);">分类筛选:</label>
          <div class="category-tabs">
            <div
              class="category-tab"
              :class="{ active: currentCategory === null && currentTag === null }"
              @click="selectCategory(null)"
            >
              全部分类
            </div>
            <div
              v-for="cat in categories"
              :key="cat.id"
              class="category-tab"
              :class="{ active: currentCategory === cat.id && currentTag === null }"
              @click="selectCategory(cat.id)"
            >
              {{ cat.name }}
            </div>
          </div>
        </div>

        <!-- 当前标签筛选提示 -->
        <div v-if="currentTag" class="current-tag-filter">
          <span>当前标签筛选: <strong>#{{ currentTag }}</strong></span>
          <button class="btn btn-sm btn-outline" @click="clearTagFilter">清除筛选</button>
        </div>

        <div v-if="filteredSkills.length === 0" class="empty-state-text">没有找到相关技能</div>
        <div v-else class="grid">
          <SkillCard
            v-for="skill in filteredSkills"
            :key="skill.id"
            :skill="skill"
            @click="viewDetail(skill.id)"
            @tag-click="selectTag"
            @author-click="viewAuthor"
          />
        </div>
      </div>
    </div>

    <div class="sidebar-section">
      <div class="card">
        <h2 class="section-title">🏆 技能排行榜</h2>
        <div class="ranking-list">
          <div
            v-for="(skill, index) in topRanked"
            :key="skill.id"
            class="ranking-item"
            @click="viewDetail(skill.id)"
          >
            <div class="ranking-position" :class="index < 3 ? `top${index+1}` : ''">
              {{ index + 1 }}
            </div>
            <div class="ranking-info">
              <div class="ranking-name">{{ skill.name }}</div>
              <div class="ranking-stats">⬇️ {{ skill.downloadCount || 0 }} 下载</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import SkillCard from '../components/SkillCard.vue'
import { toast } from '../components/Toast.vue'

export default {
  name: 'Home',
  components: {
    SkillCard
  },
  setup() {
    const router = useRouter()
    const store = useStore()
    const searchKeyword = ref('')
    const currentCategory = ref(null)
    const currentTag = ref(null)

    const categories = computed(() => store.state.categories)
    const filteredSkills = computed(() => {
      let skills = store.state.skills.filter(s => s.status === 'approved')

      if (searchKeyword.value) {
        const kw = searchKeyword.value.toLowerCase()
        skills = skills.filter(s =>
          s.name.toLowerCase().includes(kw) ||
          s.description.toLowerCase().includes(kw) ||
          (s.tags && s.tags.toLowerCase().includes(kw))
        )
      }

      if (currentCategory.value) {
        skills = skills.filter(s => s.categoryId === currentCategory.value)
      }

      if (currentTag.value) {
        const tag = currentTag.value.toLowerCase()
        skills = skills.filter(s =>
          s.tags && s.tags.toLowerCase().split(',').some(t => t.trim().toLowerCase() === tag)
        )
      }

      return skills.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    })
    const topRanked = computed(() => store.getters.topRanked)

    const filterSkills = () => {
      // 响应式计算自动处理
    }

    const selectCategory = (categoryId) => {
      currentCategory.value = categoryId
      // 切换分类时清除标签筛选
      currentTag.value = null
      filterSkills()
    }

    const selectTag = (tag) => {
      currentTag.value = tag
      // 选择标签时清除分类筛选，显示所有分类下匹配该标签的技能
      currentCategory.value = null
      filterSkills()
    }

    const clearTagFilter = () => {
      currentTag.value = null
    }

    const viewDetail = (id) => {
      router.push({ name: 'skill-detail', params: { id } })
    }

    const viewAuthor = (authorId) => {
      router.push({ name: 'author', authorId })
    }

    onMounted(async () => {
      try {
        // 确保分类和技能已加载
        if (store.state.categories.length === 0) {
          const result = await store.dispatch('fetchCategories')
          if (!result.success) {
            toast.error(result.message || '加载分类失败')
          }
        }
        if (store.state.skills.length === 0) {
          const result = await store.dispatch('fetchSkills', {})
          if (!result.success) {
            toast.error(result.message || '加载技能失败')
          }
        }
      } catch (error) {
        toast.error('加载数据失败，请检查网络连接或后端服务是否已启动')
      }
    })

    return {
      searchKeyword,
      currentCategory,
      currentTag,
      filteredSkills,
      categories,
      topRanked,
      filterSkills,
      selectCategory,
      selectTag,
      clearTagFilter,
      viewDetail,
      viewAuthor
    }
  }
}
</script>

<style scoped>
.current-tag-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: var(--primary-lighter);
  border-radius: var(--radius);
  margin: 16px 0;
}

.current-tag-filter strong {
  color: var(--primary-color);
}

.current-tag-filter .btn-sm {
  padding: 4px 12px;
  font-size: 12px;
}

.empty-state-text {
  text-align: center;
  padding: 40px;
  color: var(--text-tertiary);
  font-size: 16px;
}
</style>
