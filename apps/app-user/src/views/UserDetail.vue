<template>
  <PageContainer
    title="用户详情"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '用户管理', path: '/user/list' },
      { label: user?.name || '' }
    ]"
    @navigate="handleNavigate"
  >
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="user" class="detail">
      <div class="detail-section">
        <h3>基本信息</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">姓名</span>
            <span class="value">{{ user.name }}</span>
          </div>
          <div class="detail-item">
            <span class="label">用户名</span>
            <span class="value">{{ user.username }}</span>
          </div>
          <div class="detail-item">
            <span class="label">邮箱</span>
            <span class="value">{{ user.email }}</span>
          </div>
          <div class="detail-item">
            <span class="label">手机</span>
            <span class="value">{{ maskPhone(user.phone) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">角色</span>
            <span class="value">{{ user.role }}</span>
          </div>
          <div class="detail-item">
            <span class="label">部门</span>
            <span class="value">{{ user.department }}</span>
          </div>
        </div>
      </div>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { PageContainer } from '@project/shared-ui'
import { navigateTo, maskPhone } from '@project/shared-utils'
import { userApi } from '@project/shared-api'
import type { UserInfo } from '@project/shared-types'

const route = useRoute()
const loading = ref(false)
const user = ref<UserInfo | null>(null)

const fetchDetail = async () => {
  loading.value = true
  try {
    user.value = await userApi.getDetail(route.params.id as string)
  } catch {
    user.value = null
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
</style>
