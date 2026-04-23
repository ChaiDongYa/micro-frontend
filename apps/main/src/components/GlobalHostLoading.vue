<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="host-loading-root"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div class="host-loading-backdrop" />
      <div class="host-loading-box">
        <div class="host-loading-spinner" />
        <p v-if="message" class="host-loading-msg">{{ message }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { bus, type EventPayload } from "@project/shared-utils";

const visible = ref(false);
const message = ref("");

function onShow(p: EventPayload["global-loading:show"]) {
  message.value = p?.message ?? "";
  visible.value = true;
}

function onHide() {
  visible.value = false;
  message.value = "";
}

onMounted(() => {
  bus.on("global-loading:show", onShow);
  bus.on("global-loading:hide", onHide);
});

onUnmounted(() => {
  bus.off("global-loading:show", onShow);
  bus.off("global-loading:hide", onHide);
});
</script>

<style scoped>
.host-loading-root {
  position: fixed;
  inset: 0;
  z-index: 5000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
}
.host-loading-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.72);
}
.host-loading-box {
  position: relative;
  text-align: center;
  padding: 24px 32px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
}
.host-loading-spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 12px;
  border: 3px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: host-loading-spin 0.8s linear infinite;
}
.host-loading-msg {
  margin: 0;
  font-size: 14px;
  color: #595959;
  max-width: 280px;
}
@keyframes host-loading-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
