<template>
  <div class="data-table">
    <div v-if="$slots.search" class="table-search">
      <slot name="search" />
    </div>
    <div class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="{ width: col.width, textAlign: col.align || 'left' }"
            >
              {{ col.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length" class="loading-cell">
              <div class="loading-spinner" />加载中...
            </td>
          </tr>
          <tr v-else-if="data.length === 0">
            <td :colspan="columns.length" class="empty-cell">暂无数据</td>
          </tr>
          <tr
            v-else
            v-for="(row, index) in data"
            :key="(rowKey ? row[rowKey] : null) ?? index"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              :style="{ textAlign: col.align || 'left' }"
            >
              <slot
                :name="`cell-${col.key}`"
                :row="row"
                :value="row[col.key]"
              >
                {{ row[col.key] }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="pagination" class="table-pagination">
      <span class="total">共 {{ pagination.total }} 条</span>
      <div class="page-buttons">
        <button
          :disabled="pagination.page <= 1"
          @click="$emit('page-change', pagination.page - 1)"
        >
          上一页
        </button>
        <span class="current">
          {{ pagination.page }} /
          {{ Math.ceil(pagination.total / pagination.pageSize) }}
        </span>
        <button
          :disabled="
            pagination.page >=
            Math.ceil(pagination.total / pagination.pageSize)
          "
          @click="$emit('page-change', pagination.page + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Column {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
}
interface Pagination {
  page: number
  pageSize: number
  total: number
}
defineProps<{
  columns: Column[]
  data: any[]
  loading?: boolean
  rowKey?: string
  pagination?: Pagination
}>()
defineEmits<{ 'page-change': [page: number] }>()
</script>

<style scoped>
.data-table {
  width: 100%;
}
.table-search {
  margin-bottom: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}
.table-wrapper {
  overflow-x: auto;
}
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th {
  padding: 12px 16px;
  background: #fafafa;
  font-weight: 600;
  font-size: 13px;
  color: #666;
  border-bottom: 1px solid #f0f0f0;
}
.table td {
  padding: 12px 16px;
  font-size: 14px;
  border-bottom: 1px solid #f5f5f5;
}
.table tbody tr:hover {
  background: #fafafa;
}
.loading-cell,
.empty-cell {
  text-align: center;
  padding: 40px !important;
  color: #999;
}
.loading-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 8px;
  vertical-align: middle;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.table-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
}
.total {
  font-size: 13px;
  color: #999;
}
.page-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}
.page-buttons button {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}
.page-buttons button:hover:not(:disabled) {
  border-color: #1677ff;
  color: #1677ff;
}
.page-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.current {
  font-size: 13px;
  color: #666;
}
</style>
