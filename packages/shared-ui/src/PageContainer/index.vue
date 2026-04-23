<template>
  <div class="page-container">
    <div v-if="title || $slots.header" class="page-header">
      <div class="page-header-left">
        <h2 v-if="title" class="page-title">{{ title }}</h2>
        <p v-if="description" class="page-desc">{{ description }}</p>
        <slot name="header" />
      </div>
      <div class="page-header-right">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="breadcrumbs.length" class="page-breadcrumb">
      <span
        v-for="(item, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
      >
        <a v-if="item.path" @click="$emit('navigate', item.path)">{{
          item.label
        }}</a>
        <span v-else>{{ item.label }}</span>
        <span v-if="index < breadcrumbs.length - 1" class="separator"
          >/</span
        >
      </span>
    </div>
    <div class="page-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Breadcrumb {
  label: string
  path?: string
}
withDefaults(
  defineProps<{
    title?: string
    description?: string
    breadcrumbs?: Breadcrumb[]
  }>(),
  { breadcrumbs: () => [] }
)
defineEmits<{ navigate: [path: string] }>()
</script>

<style scoped>
.page-container {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  min-height: calc(100vh - 160px);
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}
.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}
.page-desc {
  margin: 4px 0 0;
  font-size: 14px;
  color: #999;
}
.page-breadcrumb {
  margin-bottom: 16px;
  font-size: 14px;
  color: #999;
}
.breadcrumb-item a {
  color: #1677ff;
  cursor: pointer;
}
.separator {
  margin: 0 8px;
  color: #d9d9d9;
}
</style>
