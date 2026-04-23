<template>
  <PageContainer
    title="仪表盘"
    description="数据概览"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '仪表盘' }
    ]"
    @navigate="handleNavigate"
  >
    <div class="dashboard">
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-label">今日订单</div>
          <div class="stat-value">{{ overview.todayOrders }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">今日金额</div>
          <div class="stat-value">
            {{ formatMoney(overview.todayAmount) }}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">总用户数</div>
          <div class="stat-value">{{ overview.totalUsers }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">完成率</div>
          <div class="stat-value">
            {{ overview.completionRate }}%
          </div>
        </div>
      </div>
      <div class="section">
        <h3>待处理订单 ({{ overview.pendingOrders }})</h3>
        <p class="hint">
          <a @click="navigateTo('/order/list')">前往订单管理 →</a>
        </p>
      </div>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { reactive, onMounted, onUnmounted } from 'vue'
import { PageContainer } from '@project/shared-ui'
import { formatMoney, navigateTo, bus } from '@project/shared-utils'
import { dashboardApi, type DashboardOverview } from '@project/shared-api'
import { globalStore } from '@project/shared-store'

const overview = reactive<DashboardOverview>({
  todayOrders: 0,
  todayAmount: 0,
  totalUsers: 0,
  activeUsers: 0,
  pendingOrders: 0,
  completionRate: 0
})

const onOrderCreated = () => {
  void fetchOverview()
}
const onRefreshList = (payload: { source: string }) => {
  if (payload?.source !== 'dashboard') void fetchOverview()
}

const fetchOverview = async () => {
  try {
    const data = await dashboardApi.getOverview()
    Object.assign(overview, data)
  } catch {
    /* 无后端时使用占位 0 */
  }
}
const handleNavigate = (path: string) => {
  navigateTo(path)
}

onMounted(() => {
  globalStore.setBreadcrumbs([
    { label: '首页', path: '/' },
    { label: '仪表盘' }
  ])
  bus.on('order:created', onOrderCreated)
  bus.on('refresh:list', onRefreshList)
  void fetchOverview()
})

onUnmounted(() => {
  bus.off('order:created', onOrderCreated)
  bus.off('refresh:list', onRefreshList)
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}
.stat-label {
  font-size: 14px;
  color: #999;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
}
.section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}
.section h3 {
  margin-bottom: 12px;
}
.hint a {
  color: #1677ff;
  cursor: pointer;
}
</style>
