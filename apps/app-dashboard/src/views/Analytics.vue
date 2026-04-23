<template>
  <PageContainer
    title="数据分析"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '仪表盘', path: '/dashboard/overview' },
      { label: '数据分析' }
    ]"
    @navigate="handleNavigate"
  >
    <div class="analytics">
      <div class="chart-placeholder">
        <p>数据分析页面 - 可集成 ECharts 等图表库</p>
      </div>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { PageContainer } from '@project/shared-ui'
import { navigateTo } from '@project/shared-utils'

const handleNavigate = (path: string) => {
  navigateTo(path)
}
</script>

<style scoped>
.chart-placeholder {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  border-radius: 8px;
  color: #999;
}
</style>
