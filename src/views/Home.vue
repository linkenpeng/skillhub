<template>
  <div class="home-layout">
    <div class="main-section">
      <div class="card skills-container">
        <h2 class="section-title">技能中心</h2>
        <div class="search-box">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索技能名称、描述..."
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
              :class="{ active: currentCategory === null }"
              @click="selectCategory(null)"
            >
              全部分类
            </div>
            <div
              v-for="cat in categories"
              :key="cat.id"
              class="category-tab"
              :class="{ active: currentCategory === cat.id }"
              @click="selectCategory(cat.id)"
            >
              {{ cat.name }}
            </div>
          </div>
        </div>

        <div v-if="filteredSkills.length === 0" class="empty-state-text">没有找到相关技能</div>
        <div v-else class="grid">
          <SkillCard
            v-for="skill in filteredSkills"
            :key="skill.id"
            :skill="skill"
            @click="viewDetail(skill.id)"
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

    const categories = computed(() => store.state.categories)
    const filteredSkills = computed(() =>
      store.getters.searchSkills(searchKeyword.value, currentCategory.value)
    )
    const topRanked = computed(() => store.getters.topRanked)

    const filterSkills = () => {
      // 响应式计算自动处理
    }

    const selectCategory = (categoryId) => {
      currentCategory.value = categoryId
    }

    const viewDetail = (id) => {
      router.push({ name: 'skill-detail', params: { id } })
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
          const result = await store.dispatch('fetchSkills')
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
      filteredSkills,
      categories,
      topRanked,
      filterSkills,
      selectCategory,
      viewDetail
    }
  }
}
</script>
