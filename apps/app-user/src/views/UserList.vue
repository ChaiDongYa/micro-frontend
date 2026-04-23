<template>
  <PageContainer
    title="用户管理"
    description="管理系统用户"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '用户管理' }
    ]"
    @navigate="handleNavigate"
  >
    <template #actions>
      <button class="btn-primary" @click="handleCreate">新增用户</button>
    </template>
    <DataTable
      :columns="columns"
      :data="userList"
      :loading="loading"
      row-key="id"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #search>
        <div class="search-bar">
          <input
            v-model="keyword"
            class="search-input"
            placeholder="搜索用户名"
          />
          <select v-model="roleFilter" class="search-select">
            <option value="">全部角色</option>
            <option value="admin">管理员</option>
            <option value="manager">经理</option>
            <option value="operator">运营</option>
            <option value="viewer">访客</option>
          </select>
          <button class="btn-search" @click="fetchUsers">搜索</button>
        </div>
      </template>
      <template #cell-role="{ value }">
        <StatusTag
          :label="roleMap[value as UserRole]"
          :type="value === 'admin' ? 'error' : 'default'"
        />
      </template>
      <template #cell-status="{ value }">
        <StatusTag
          :label="value === 'active' ? '正常' : '禁用'"
          :type="value === 'active' ? 'success' : 'error'"
        />
      </template>
    </DataTable>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { PageContainer, StatusTag, DataTable } from '@project/shared-ui'
import { navigateTo } from '@project/shared-utils'
import { userApi } from '@project/shared-api'
import { globalStore } from '@project/shared-store'
import type { UserInfo, UserRole } from '@project/shared-types'

const loading = ref(false)
const keyword = ref('')
const roleFilter = ref('')
const userList = ref<UserInfo[]>([])
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const columns = [
  { key: 'name', title: '姓名', width: '120px' },
  { key: 'username', title: '用户名', width: '150px' },
  { key: 'email', title: '邮箱', width: '200px' },
  { key: 'role', title: '角色', width: '100px' },
  { key: 'status', title: '状态', width: '100px' },
  { key: 'createdAt', title: '创建时间', width: '180px' }
]

const roleMap: Record<UserRole, string> = {
  admin: '管理员',
  manager: '经理',
  operator: '运营',
  viewer: '访客'
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const data = await userApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: keyword.value,
      role: roleFilter.value || undefined
    })
    userList.value = data.list
    pagination.total = data.total
  } catch {
    userList.value = []
  } finally {
    loading.value = false
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchUsers()
}
const handleNavigate = (path: string) => {
  navigateTo(path)
}
const handleCreate = () => {
  console.log('新增用户')
}

onMounted(() => {
  globalStore.setBreadcrumbs([
    { label: '首页', path: '/' },
    { label: '用户管理' }
  ])
  fetchUsers()
})
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 12px;
  align-items: center;
}
.search-input {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  width: 200px;
}
.search-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
}
.btn-search,
.btn-primary {
  padding: 8px 20px;
  background: #1677ff;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}
</style>
