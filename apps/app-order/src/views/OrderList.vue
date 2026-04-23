<template>
  <PageContainer
    title="订单管理"
    description="查看和管理所有订单"
    :breadcrumbs="[{ label: '首页', path: '/' }, { label: '订单管理' }]"
    @navigate="handleNavigate"
  >
    <template #actions>
      <button type="button" class="btn-outline" @click="dialogOpen = true">
        子应用内弹窗
      </button>
      <button type="button" class="btn-host" @click="openHostDialog">
        主应用弹窗
      </button>
      <button type="button" class="btn-link" @click="goUserManagement">
        用户管理
      </button>
      <button class="btn-primary" @click="handleExport">导出</button>
    </template>
    <DataTable
      :columns="columns"
      :data="orderList"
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
            placeholder="搜索订单号"
          />
          <select v-model="statusFilter" class="search-select">
            <option value="">全部状态</option>
            <option value="pending">待支付</option>
            <option value="paid">已支付</option>
            <option value="completed">已完成</option>
          </select>
          <button class="btn-search" @click="fetchOrders">搜索</button>
        </div>
      </template>
      <template #cell-status="{ value }">
        <StatusTag
          v-if="statusMap[value as OrderStatus]"
          :label="statusMap[value as OrderStatus].label"
          :type="statusMap[value as OrderStatus].type"
        />
      </template>
      <template #cell-totalAmount="{ value }">
        {{ formatMoney(value) }}
      </template>
      <template #cell-createdAt="{ value }">
        {{ formatDate(value, "YYYY-MM-DD HH:mm") }}
      </template>
    </DataTable>
  </PageContainer>

  <OrderSampleDialog v-model="dialogOpen" @confirm="onDialogConfirm" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import OrderSampleDialog from "../components/OrderSampleDialog.vue";
import { PageContainer, StatusTag, DataTable } from "@project/shared-ui";
import {
  formatMoney,
  formatDate,
  navigateTo,
  openGlobalDialog,
} from "@project/shared-utils";
import { orderApi } from "@project/shared-api";
import { globalStore } from "@project/shared-store";
import type { OrderInfo, OrderStatus } from "@project/shared-types";

const dialogOpen = ref(false);
const loading = ref(false);
const keyword = ref("");
const statusFilter = ref("");
const orderList = ref<OrderInfo[]>([]);
const pagination = reactive({ page: 1, pageSize: 20, total: 0 });

const columns = [
  { key: "orderNo", title: "订单号", width: "180px" },
  { key: "userName", title: "用户", width: "120px" },
  {
    key: "totalAmount",
    title: "金额",
    width: "120px",
    align: "right" as const,
  },
  { key: "status", title: "状态", width: "120px" },
  { key: "createdAt", title: "创建时间", width: "180px" },
];

type StatusTagType = "success" | "warning" | "error" | "default" | "processing";
const statusMap: Record<OrderStatus, { label: string; type: StatusTagType }> = {
  pending: { label: "待支付", type: "warning" },
  paid: { label: "已支付", type: "processing" },
  shipping: { label: "配送中", type: "processing" },
  completed: { label: "已完成", type: "success" },
  cancelled: { label: "已取消", type: "error" },
  refunded: { label: "已退款", type: "default" },
};

const fetchOrders = async () => {
  loading.value = true;
  try {
    const data = await orderApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: keyword.value,
      status: (statusFilter.value as OrderStatus) || undefined,
    });
    orderList.value = data.list;
    pagination.total = data.total;
  } catch {
    orderList.value = [];
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  fetchOrders();
};
const handleNavigate = (path: string) => {
  navigateTo(path);
};
const handleExport = () => {
  console.log("导出订单");
};

const onDialogConfirm = () => {
  console.log("[订单子应用] 弹窗已确认");
};

const openHostDialog = () => {
  openGlobalDialog({
    title: "来自订单子应用",
    message:
      "通过 notifyMain → 主应用 SubApp onMessage → bus.emit，弹窗挂在主文档 body，可盖住侧栏与顶栏。",
  });
};

/** 跳到主应用「用户」微应用（与 wujieConfig / 主路由前缀一致） */
const goUserManagement = () => {
  navigateTo("/user");
};

onMounted(() => {
  globalStore.setBreadcrumbs([
    { label: "首页", path: "/" },
    { label: "订单管理" },
  ]);
  fetchOrders();
});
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
.btn-link {
  padding: 8px 16px;
  margin-right: 8px;
  background: #fff;
  color: #1677ff;
  border: 1px solid #1677ff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}
.btn-link:hover {
  background: #e6f4ff;
}
.btn-outline {
  padding: 8px 16px;
  margin-right: 8px;
  background: #fff;
  color: #595959;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}
.btn-outline:hover {
  color: #1677ff;
  border-color: #1677ff;
}
.btn-host {
  padding: 8px 16px;
  margin-right: 8px;
  background: #fff7e6;
  color: #d46b08;
  border: 1px solid #ffd591;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}
.btn-host:hover {
  background: #ffe7ba;
  border-color: #ffc069;
}
</style>
