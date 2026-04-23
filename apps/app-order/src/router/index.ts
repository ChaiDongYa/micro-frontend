import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: { name: 'OrderList' } },
  {
    path: '/list',
    name: 'OrderList',
    component: () => import('../views/OrderList.vue')
  },
  {
    path: '/detail/:id',
    name: 'OrderDetail',
    component: () => import('../views/OrderDetail.vue')
  }
]

export default routes
