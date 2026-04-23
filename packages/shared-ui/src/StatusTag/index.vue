<template>
  <span :class="['status-tag', `status-${type}`]">
    <span class="dot" />{{ label }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  type: 'success' | 'warning' | 'error' | 'default' | 'processing'
}>()
</script>

<style scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  font-size: 13px;
  border-radius: 4px;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.status-success {
  color: #52c41a;
  background: #f6ffed;
}
.status-success .dot {
  background: #52c41a;
}
.status-warning {
  color: #faad14;
  background: #fffbe6;
}
.status-warning .dot {
  background: #faad14;
}
.status-error {
  color: #ff4d4f;
  background: #fff2f0;
}
.status-error .dot {
  background: #ff4d4f;
}
.status-processing {
  color: #1677ff;
  background: #e6f4ff;
}
.status-processing .dot {
  background: #1677ff;
  animation: pulse 1.2s infinite;
}
.status-default {
  color: #999;
  background: #f5f5f5;
}
.status-default .dot {
  background: #999;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}
</style>
