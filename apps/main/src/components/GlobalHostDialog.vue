<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="host-dialog-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-dialog-title"
    >
      <div class="host-dialog-mask" @click="close" />
      <div class="host-dialog-panel" @click.stop>
        <h3 id="host-dialog-title" class="host-dialog-title">{{ title }}</h3>
        <p v-if="message" class="host-dialog-msg">{{ message }}</p>
        <p v-else class="host-dialog-msg muted">蒙层挂在<strong>主应用</strong>的 <code>document.body</code>，盖住侧栏与顶栏。</p>
        <div class="host-dialog-footer">
          <button type="button" class="btn ghost" @click="close">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { bus, type EventPayload } from '@project/shared-utils'

const visible = ref(false)
const title = ref('主应用提示')
const message = ref('')

function open(p: EventPayload['global-dialog:open']) {
  title.value = p.title || '提示'
  message.value = p.message || ''
  visible.value = true
}

function close() {
  visible.value = false
  bus.emit('global-dialog:close')
}

onMounted(() => {
  bus.on('global-dialog:open', open)
})

onUnmounted(() => {
  bus.off('global-dialog:open', open)
})
</script>

<style scoped>
.host-dialog-root {
  position: fixed;
  inset: 0;
  z-index: 4000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}
.host-dialog-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
}
.host-dialog-panel {
  position: relative;
  width: 100%;
  max-width: 440px;
  padding: 22px 24px 18px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.2);
}
.host-dialog-title {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.host-dialog-msg {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.65;
  color: #434343;
}
.host-dialog-msg.muted {
  color: #8c8c8c;
}
.host-dialog-msg code {
  padding: 0 5px;
  border-radius: 4px;
  background: #f0f0f0;
  font-size: 13px;
}
.host-dialog-footer {
  display: flex;
  justify-content: flex-end;
}
.btn {
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
.btn.ghost {
  border: 1px solid #d9d9d9;
  background: #fff;
  color: #595959;
}
.btn.ghost:hover {
  color: #1677ff;
  border-color: #1677ff;
}
</style>
