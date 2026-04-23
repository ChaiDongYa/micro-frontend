<template>
  <div
    v-if="visible"
    class="loading-overlay"
    :class="
      mode === 'container' ? 'loading-overlay--container' : 'loading-overlay--global'
    "
  >
    <div class="loading-box">
      <div class="spinner" />
      <p v-if="message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    visible: boolean
    message?: string
    /** global：fixed 全视口；container：absolute 铺满父级（父节点需 position 非 static） */
    mode?: 'global' | 'container'
  }>(),
  { mode: 'global' }
)
</script>

<style scoped>
.loading-overlay {
  background: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-overlay--global {
  position: fixed;
  inset: 0;
  z-index: 9999;
}
.loading-overlay--container {
  position: absolute;
  inset: 0;
  z-index: 10;
}
.loading-box {
  text-align: center;
}
.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.loading-box p {
  margin: 0;
  font-size: 14px;
  color: #666;
}
</style>
