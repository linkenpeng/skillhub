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
    <div class="skill-card-footer">
      <div class="skill-meta">
        👤 {{ skill.authorName }} |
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
  emits: ['click'],
  setup(props, { emit }) {
    const store = useStore()
    const isLoggedIn = computed(() => store.getters.isLoggedIn)
    const isFavorite = computed(() => store.getters.isFavorite(props.skill.id))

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
      toggleFavorite,
      getStatusBadgeClass,
      getStatusText
    }
  }
}
</script>
