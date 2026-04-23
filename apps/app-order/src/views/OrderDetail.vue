<template>
  <PageContainer
    title="订单详情"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '订单管理', path: '/order/list' },
      { label: order?.orderNo || '' }
    ]"
    @navigate="handleNavigate"
  >
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="order" class="detail">
      <div class="detail-section">
        <h3>基本信息</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">订单号</span>
            <span class="value">{{ order.orderNo }}</span>
          </div>
          <div class="detail-item">
            <span class="label">用户</span>
            <span class="value">{{ order.userName }}</span>
          </div>
          <div class="detail-item">
            <span class="label">状态</span>
            <StatusTag
              v-if="order"
              :label="statusText(order.status)"
              :type="order.status === 'completed' ? 'success' : 'warning'"
            />
          </div>
          <div class="detail-item">
            <span class="label">金额</span>
            <span class="value">{{
              formatMoney(order.totalAmount)
            }}</span>
          </div>
          <div class="detail-item">
            <span class="label">创建时间</span>
            <span class="value">{{
              formatDate(order.createdAt)
            }}</span>
          </div>
        </div>
      </div>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { PageContainer, StatusTag } from '@project/shared-ui'
import { formatMoney, formatDate, navigateTo } from '@project/shared-utils'
import { orderApi } from '@project/shared-api'
import type { OrderInfo, OrderStatus } from '@project/shared-types'

const route = useRoute()
const loading = ref(false)
const order = ref<OrderInfo | null>(null)

const map: Record<OrderStatus, string> = {
  pending: '待支付',
  paid: '已支付',
  shipping: '配送中',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款'
}
function statusText(s: OrderStatus) {
  return map[s] || s
}

const fetchDetail = async () => {
  loading.value = true
  try {
    order.value = await orderApi.getDetail(route.params.id as string)
  } catch {
    order.value = null
  } finally {
    loading.value = false
  }
}

const handleNavigate = (path: string) => {
  navigateTo(path)
}
onMounted(fetchDetail)
</script>

<style scoped>
.detail-section {
  margin-bottom: 24px;
}
.detail-section h3 {
  margin-bottom: 16px;
  font-size: 16px;
  color: #1a1a1a;
}
.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.detail-item {
  display: flex;
  gap: 12px;
}
.detail-item .label {
  color: #999;
  min-width: 80px;
}
.detail-item .value {
  color: #1a1a1a;
}
</style>
