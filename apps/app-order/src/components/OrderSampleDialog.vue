<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="order-dialog-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-dialog-title"
    >
      <div
        class="order-dialog-mask"
        @click="emit('update:modelValue', false)"
      />
      <div class="order-dialog-panel" @click.stop>
        <h3 id="order-dialog-title" class="order-dialog-title">
          {{ title }}
        </h3>
        <p class="order-dialog-desc">
          蒙层与弹窗均挂在<strong>订单子应用</strong>所在文档（无界 iframe 内）的
          <code>body</code>，不会盖住主应用侧栏与顶栏。若需要整屏含壳，再在主应用里做全局弹窗。
        </p>
        <div class="order-dialog-footer">
          <button type="button" class="btn ghost" @click="emit('update:modelValue', false)">
            取消
          </button>
          <button type="button" class="btn primary" @click="onConfirm">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
  }>(),
  { title: '订单提示' }
)

const emit = defineEmits<{
  'update:modelValue': [boolean]
  confirm: []
}>()

function onConfirm() {
  emit('confirm')
  emit('update:modelValue', false)
}
</script>

<style scoped>
.order-dialog-root {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}
.order-dialog-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
}
.order-dialog-panel {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 20px 24px 16px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}
.order-dialog-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}
.order-dialog-desc {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.6;
  color: #595959;
}
.order-dialog-desc code {
  padding: 0 6px;
  border-radius: 4px;
  background: #f5f5f5;
  font-size: 13px;
}
.order-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.btn {
  padding: 8px 18px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid transparent;
}
.btn.ghost {
  border-color: #d9d9d9;
  background: #fff;
  color: #595959;
}
.btn.ghost:hover {
  color: #1677ff;
  border-color: #1677ff;
}
.btn.primary {
  background: #1677ff;
  color: #fff;
  border-color: #1677ff;
}
.btn.primary:hover {
  background: #4096ff;
  border-color: #4096ff;
}
</style>
