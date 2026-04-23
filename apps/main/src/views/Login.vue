<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="title">管理系统</h1>
      <p class="subtitle">请登录以继续使用</p>
      <form class="form" @submit.prevent="onSubmit">
        <label class="field">
          <span>用户名</span>
          <input
            v-model.trim="username"
            type="text"
            name="username"
            autocomplete="username"
            placeholder="任意非空用户名"
          />
        </label>
        <label class="field">
          <span>密码</span>
          <input
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            placeholder="演示环境任意密码"
          />
        </label>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit" class="submit" :disabled="loading">
          {{ loading ? "登录中…" : "登录" }}
        </button>
      </form>
      <p class="hint">演示：输入用户名与密码即可进入（无真实接口校验）</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { globalStore } from "@project/shared-store";
import { preloadAllSubApps } from "@/wujieConfig";

onMounted(() => {
  preloadAllSubApps();
});

const route = useRoute();
const router = useRouter();

const username = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

function onSubmit() {
  error.value = "";
  if (!username.value) {
    error.value = "请输入用户名";
    return;
  }
  if (!password.value) {
    error.value = "请输入密码";
    return;
  }
  loading.value = true;
  window.setTimeout(() => {
    globalStore.setUser({
      id: "1",
      name: username.value,
      role: "admin",
      token: `mock-${Date.now()}`,
      avatar: "",
    });
    loading.value = false;
    const raw = route.query.redirect;
    const target =
      typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//")
        ? raw
        : "/dashboard";
    router.replace(target);
  }, 280);
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(145deg, #0b1426 0%, #1a2744 45%, #243352 100%);
}
.login-card {
  width: 100%;
  max-width: 400px;
  padding: 40px 36px 32px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.25);
}
.title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
}
.subtitle {
  margin: 8px 0 28px;
  font-size: 14px;
  color: #8c8c8c;
  text-align: center;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #595959;
}
.field input {
  height: 42px;
  padding: 0 12px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}
.field input:focus {
  outline: none;
  border-color: #1677ff;
  box-shadow: 0 0 0 2px rgba(22, 119, 255, 0.12);
}
.error {
  margin: -4px 0 0;
  font-size: 13px;
  color: #ff4d4f;
}
.submit {
  height: 44px;
  margin-top: 4px;
  border: none;
  border-radius: 8px;
  background: #1677ff;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.submit:hover:not(:disabled) {
  background: #4096ff;
}
.submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
.hint {
  margin: 20px 0 0;
  font-size: 12px;
  color: #bfbfbf;
  text-align: center;
  line-height: 1.5;
}
</style>
