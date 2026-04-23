import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: { name: 'DashboardOverview' } },
  {
    path: '/overview',
    name: 'DashboardOverview',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('../views/Analytics.vue')
  }
]

export default routes
