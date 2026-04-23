<template>
  <GlobalHostDialog />
  <GlobalHostLoading />
  <div class="layout">
    <AppSidebar />
    <div class="layout-right">
      <AppHeader />
      <main class="layout-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import GlobalHostDialog from '@/components/GlobalHostDialog.vue'
import GlobalHostLoading from '@/components/GlobalHostLoading.vue'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.layout-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.layout-main {
  flex: 1;
  padding: 24px;
  background: #f5f5f5;
  overflow: auto;
}
</style>
