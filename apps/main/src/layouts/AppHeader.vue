<template>
  <header class="app-header">
    <div class="header-left">
      <span class="breadcrumb">
        <template
          v-for="(item, index) in store.state.breadcrumbs"
          :key="index"
        >
          <span>{{ item.label }}</span>
          <span v-if="index < store.state.breadcrumbs.length - 1">
            /
          </span>
        </template>
      </span>
    </div>
    <div class="header-right">
      <button class="theme-btn" @click="store.toggleTheme()">
        {{ store.state.app.theme === 'light' ? '深色' : '浅色' }}
      </button>
      <span class="user-name">{{
        store.state.user?.name || '未登录'
      }}</span>
      <button v-if="store.isLoggedIn()" type="button" class="logout-btn" @click="logout">
        退出
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { globalStore as store } from '@project/shared-store'

const router = useRouter()

function logout() {
  store.clearUser()
  router.push('/login')
}
</script>

<style scoped>
.app-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}
.breadcrumb {
  font-size: 14px;
  color: #999;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
.theme-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}
.user-name {
  font-size: 14px;
  color: #1a1a1a;
}
.logout-btn {
  padding: 6px 12px;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  background: #fff2f0;
  color: #cf1322;
  cursor: pointer;
  font-size: 13px;
}
.logout-btn:hover {
  background: #ffccc7;
}
</style>
