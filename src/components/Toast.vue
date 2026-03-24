<template>
  <transition name="toast">
    <div v-if="visible" class="toast-container">
      <div
        class="toast-message"
        :class="`toast-${type}`"
      >
        <span class="toast-icon">{{ icon }}</span>
        <span class="toast-text">{{ message }}</span>
        <button class="toast-close" @click="hide">×</button>
      </div>
    </div>
  </transition>
</template>

<script>
import { ref, computed } from 'vue'

let showToastInstance = null

export const toast = {
  success(message, duration = 3000) {
    if (showToastInstance) {
      showToastInstance(message, 'success', duration)
    }
  },
  error(message, duration = 5000) {
    if (showToastInstance) {
      showToastInstance(message, 'error', duration)
    }
  },
  warning(message, duration = 4000) {
    if (showToastInstance) {
      showToastInstance(message, 'warning', duration)
    }
  }
}

export default {
  name: 'Toast',
  setup() {
    const visible = ref(false)
    const message = ref('')
    const type = ref('info')
    let timer = null

    const icon = computed(() => {
      const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      }
      return icons[type.value]
    })

    const show = (msg, msgType, duration = 3000) => {
      message.value = msg
      type.value = msgType
      visible.value = true

      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        visible.value = false
      }, duration)
    }

    const hide = () => {
      visible.value = false
      if (timer) clearTimeout(timer)
    }

    showToastInstance = show

    return {
      visible,
      message,
      type,
      icon,
      show,
      hide
    }
  }
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.toast-container {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 9999;
  max-width: 400px;
}

.toast-message {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 10px;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 14px;
  line-height: 1.5;
}

.toast-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: 10px;
  border-radius: 50%;
  font-weight: bold;
}

.toast-text {
  flex: 1;
  word-break: break-word;
}

.toast-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: inherit;
  opacity: 0.6;
  padding: 0 4px;
  transition: opacity 0.2s;
}

.toast-close:hover {
  opacity: 1;
}

.toast-success {
  background: #f0f9ff;
  color: #0369a1;
  border-left: 4px solid #0ea5e9;
}

.toast-success .toast-icon {
  background: #0ea5e9;
  color: white;
}

.toast-error {
  background: #fef2f2;
  color: #991b1b;
  border-left: 4px solid #ef4444;
}

.toast-error .toast-icon {
  background: #ef4444;
  color: white;
}

.toast-warning {
  background: #fffbeb;
  color: #92400e;
  border-left: 4px solid #f59e0b;
}

.toast-warning .toast-icon {
  background: #f59e0b;
  color: white;
}

.toast-info {
  background: #f0f9ff;
  color: #0369a1;
  border-left: 4px solid #6366f1;
}

.toast-info .toast-icon {
  background: #6366f1;
  color: white;
}
</style>
