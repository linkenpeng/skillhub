<template>
  <div class="skill-card" @click="$emit('click')">
    <div class="skill-card-header">
      <div>
        <h3>{{ skill.name }}</h3>
        <span class="skill-category">{{ skill.categoryName }}</span>
        <span :class="getStatusBadgeClass(skill.status)">{{ getStatusText(skill.status) }}</span>
      </div>
      <button
        v-if="isLoggedIn"
        class="btn-favorite"
        :class="{ active: isFavorite }"
        @click.stop="toggleFavorite"
      >
        {{ isFavorite ? '❤️' : '🤍' }}
      </button>
    </div>
    <p class="skill-description">{{ skill.description }}</p>
    <div v-if="skill.tags" class="skill-tags">
      <span
        v-for="tag in parsedTags"
        :key="tag"
        class="skill-tag"
        @click.stop="$emit('tag-click', tag)"
      >
        #{{ tag }}
      </span>
    </div>
    <div class="skill-card-footer">
      <div class="skill-meta">
        👤 <a class="author-link" @click.stop="$emit('author-click', skill.authorId)">{{ skill.authorName }}</a> |
        ⬇️ {{ skill.downloadCount || 0 }} |
        ❤️ {{ skill.favoriteCount || 0 }}
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'

export default {
  name: 'SkillCard',
  props: {
    skill: {
      type: Object,
      required: true
    }
  },
  emits: ['click', 'tag-click', 'author-click'],
  setup(props, { emit }) {
    const store = useStore()
    const isLoggedIn = computed(() => store.getters.isLoggedIn)
    const isFavorite = computed(() => store.getters.isFavorite(props.skill.id))

    // 解析标签（逗号分隔的字符串转数组）
    const parsedTags = computed(() => {
      if (!props.skill.tags) return []
      return props.skill.tags.split(',').map(t => t.trim()).filter(t => t)
    })

    const toggleFavorite = async () => {
      await store.dispatch('toggleFavorite', props.skill.id)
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

    return {
      isLoggedIn,
      isFavorite,
      parsedTags,
      toggleFavorite,
      getStatusBadgeClass,
      getStatusText
    }
  }
}
</script>

<style scoped>
.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.skill-tag {
  display: inline-block;
  padding: 2px 8px;
  background-color: var(--primary-lighter);
  color: var(--primary-color);
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: var(--transition);
}

.skill-tag:hover {
  background-color: var(--primary-light);
  transform: scale(1.05);
}

.author-link {
  color: var(--primary-color);
  text-decoration: none;
  cursor: pointer;
}

.author-link:hover {
  text-decoration: underline;
}
</style>
