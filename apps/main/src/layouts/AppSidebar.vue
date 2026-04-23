<template>
  <aside :class="['sidebar', { collapsed: store.state.app.collapsed }]">
    <div class="logo">
      <span v-if="!store.state.app.collapsed">管理系统</span>
      <span v-else>MS</span>
    </div>
    <nav class="menu">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        custom
        v-slot="{ href, navigate }"
      >
        <a
          :href="href"
          class="menu-item"
          :class="{ 'is-active': isMenuActive(item.path) }"
          @click="navigate"
        >
          <span class="icon">{{ item.icon }}</span>
          <span v-if="!store.state.app.collapsed" class="label">{{
            item.label
          }}</span>
        </a>
      </router-link>
    </nav>
    <button class="toggle-btn" @click="store.toggleSidebar()">
      {{ store.state.app.collapsed ? '展开' : '收起' }}
    </button>
  </aside>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { globalStore as store } from '@project/shared-store'

const route = useRoute()

/** 与微应用 catch-all 路由一致：/user、/user/list 都高亮「用户管理」 */
function isMenuActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

const menuItems = [
  { path: '/dashboard', label: '仪表盘', icon: '📊' },
  { path: '/order', label: '订单管理', icon: '📦' },
  { path: '/user', label: '用户管理', icon: '👥' },
  { path: '/react-demo', label: 'React Demo', icon: '⚛️' },
  { path: '/resources/ui-frameworks', label: 'UI 框架文档', icon: '📚' }
]
</script>

<style scoped>
.sidebar {
  width: 220px;
  background: #001529;
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}
.sidebar.collapsed {
  width: 64px;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.menu {
  flex: 1;
  padding: 12px 0;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  transition: all 0.2s;
}
.menu-item:hover,
.menu-item.is-active {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}
.icon {
  font-size: 16px;
}
.label {
  font-size: 14px;
}
.toggle-btn {
  padding: 12px;
  background: none;
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  font-size: 13px;
}
</style>
