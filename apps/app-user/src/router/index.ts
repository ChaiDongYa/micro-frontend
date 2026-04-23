import type { RouteRecordRaw } from 'vue-router'

/**
 * 路径须以 / 开头（Vue Router 要求）。
 * createWebHistory('/user') 下用 /list、/detail/...，浏览器为 /user/list，不会叠成 /user/user/...
 */
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: { name: 'UserList' } },
  {
    path: '/list',
    name: 'UserList',
    component: () => import('../views/UserList.vue')
  },
  {
    path: '/detail/:id',
    name: 'UserDetail',
    component: () => import('../views/UserDetail.vue')
  }
]

export default routes
