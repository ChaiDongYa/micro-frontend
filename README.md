# 微前端项目完整技术文档

## 一、项目概述

- **项目名称**: 某大型多团队协作管理系统
- **技术栈**: Vue3 + Vite + TypeScript + Wujie + pnpm Monorepo
- **包管理**: pnpm workspace
- **构建编排**: Turbo
- **微前端框架**: Wujie

## 二、项目目录结构

```
micro-frontend-project/
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── .npmrc
├── turbo.json
├── tsconfig.base.json
├── .env
├── .env.development
├── .env.production
├── docker-compose.yml
│
├── apps/
│   ├── main/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── nginx.conf
│   │   └── src/
│   │       ├── main.ts
│   │       ├── App.vue
│   │       ├── env.d.ts
│   │       ├── router/index.ts
│   │       ├── views/SubApp.vue
│   │       ├── views/Home.vue
│   │       ├── wujieConfig.ts
│   │       ├── layouts/MainLayout.vue
│   │       ├── layouts/AppHeader.vue
│   │       ├── layouts/AppSidebar.vue
│   │       └── styles/global.css
│   │
│   ├── app-order/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── nginx.conf
│   │   └── src/
│   │       ├── main.ts
│   │       ├── App.vue
│   │       ├── env.d.ts
│   │       ├── router/index.ts
│   │       ├── views/OrderList.vue
│   │       ├── views/OrderDetail.vue
│   │       └── styles/global.css
│   │
│   ├── app-user/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── nginx.conf
│   │   └── src/
│   │       ├── main.ts
│   │       ├── App.vue
│   │       ├── router/index.ts
│   │       ├── views/UserList.vue
│   │       ├── views/UserDetail.vue
│   │       └── styles/global.css
│   │
│   └── app-dashboard/
│       ├── package.json
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── Dockerfile
│       ├── nginx.conf
│       └── src/
│           ├── main.ts
│           ├── App.vue
│           ├── router/index.ts
│           ├── views/Dashboard.vue
│           ├── views/Analytics.vue
│           └── styles/global.css
│
├── packages/
│   ├── shared-types/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── api.ts
│   │       ├── user.ts
│   │       ├── order.ts
│   │       └── common.ts
│   │
│   ├── shared-utils/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── request.ts
│   │       ├── storage.ts
│   │       ├── format.ts
│   │       ├── validate.ts
│   │       ├── event-bus.ts
│   │       └── bridge.ts
│   │
│   ├── shared-ui/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── PageContainer/index.vue
│   │       ├── StatusTag/index.vue
│   │       ├── DataTable/index.vue
│   │       └── Loading/index.vue
│   │
│   ├── shared-api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── order.ts
│   │       ├── user.ts
│   │       └── dashboard.ts
│   │
│   └── shared-store/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/index.ts
│
├── .github/workflows/deploy.yml
└── docs/architecture.md
```

## 三、根目录配置文件

### 3.1 package.json

```json
{
  "name": "micro-frontend-project",
  "private": true,
  "version": "1.0.0",
  "description": "某大型多团队协作管理系统 - 微前端架构",
  "scripts": {
    "dev": "turbo run dev",
    "dev:main": "turbo run dev --filter=main",
    "dev:sub": "turbo run dev --filter='./apps/*' --filter='!main'",
    "dev:order": "pnpm --filter app-order dev",
    "dev:user": "pnpm --filter app-user dev",
    "dev:dashboard": "pnpm --filter app-dashboard dev",
    "build": "turbo run build",
    "build:shared": "turbo run build --filter='./packages/*'",
    "build:apps": "turbo run build --filter='./apps/*'",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check",
    "clean": "turbo run clean && rm -rf node_modules/.cache",
    "test": "turbo run test"
  },
  "devDependencies": {
    "turbo": "^1.13.0",
    "typescript": "^5.3.0",
    "eslint": "^8.56.0",
    "@types/node": "^20.11.0"
  },
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  }
}
```

### 3.2 pnpm-workspace.yaml

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### 3.3 .npmrc

```ini
shamefully-hoist=true
strict-peer-dependencies=false
public-hoist-pattern[]=*eslint*
public-hoist-pattern[]=*prettier*
auto-install-peers=true
```

### 3.4 turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env", ".env.local", "tsconfig.base.json"],
  "globalEnv": ["NODE_ENV", "VITE_API_BASE"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"],
      "inputs": ["src/**", "tsconfig.json", "vite.config.ts", "package.json"]
    },
    "build:shared": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"],
      "inputs": ["src/**", "tsconfig.json", "package.json"]
    },
    "dev": { "cache": false, "persistent": true },
    "lint": { "inputs": ["src/**", ".eslintrc.cjs"] },
    "test": { "dependsOn": ["build"], "inputs": ["src/**", "tests/**"] },
    "type-check": { "dependsOn": ["^build"], "inputs": ["src/**", "tsconfig.json"] },
    "clean": { "cache": false }
  }
}
```

### 3.5 tsconfig.base.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "preserve",
    "importHelpers": true,
    "experimentalDecorators": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "sourceMap": true,
    "baseUrl": ".",
    "paths": {
      "@project/shared-types": ["packages/shared-types/src"],
      "@project/shared-utils": ["packages/shared-utils/src"],
      "@project/shared-ui": ["packages/shared-ui/src"],
      "@project/shared-api": ["packages/shared-api/src"],
      "@project/shared-store": ["packages/shared-store/src"]
    }
  },
  "exclude": ["node_modules", "dist"]
}
```

### 3.6 环境变量

```bash
# .env
VITE_APP_NAME=微前端管理系统

# .env.development
VITE_API_BASE=http://localhost:8080
VITE_ORDER_URL=http://localhost:3001
VITE_USER_URL=http://localhost:3002
VITE_DASHBOARD_URL=http://localhost:3003

# .env.production
VITE_API_BASE=https://api.example.com
VITE_ORDER_URL=https://example.com/app-order
VITE_USER_URL=https://example.com/app-user
VITE_DASHBOARD_URL=https://example.com/app-dashboard
```

## 四、共享包

### 4.1 shared-types

**packages/shared-types/package.json**

```json
{
  "name": "@project/shared-types",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json --emitDeclarationOnly --outDir dist",
    "dev": "tsc -p tsconfig.json --emitDeclarationOnly --outDir dist --watch"
  },
  "devDependencies": { "typescript": "^5.3.0" }
}
```

**packages/shared-types/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true,
    "emitDeclarationOnly": true
  },
  "include": ["src"]
}
```

**packages/shared-types/src/api.ts**

```typescript
export interface ApiResponse<T = any> {
  code: number
  data: T
  message: string
  timestamp: number
}

export interface PaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
```

**packages/shared-types/src/user.ts**

```typescript
export interface UserInfo {
  id: string
  username: string
  name: string
  email: string
  phone: string
  avatar: string
  role: UserRole
  department: string
  status: 'active' | 'inactive' | 'banned'
  createdAt: string
  updatedAt: string
}

export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer'

export interface LoginParams {
  username: string
  password: string
  captcha?: string
}

export interface LoginResult {
  token: string
  refreshToken: string
  expiresIn: number
  user: UserInfo
}
```

**packages/shared-types/src/order.ts**

```typescript
export interface OrderInfo {
  id: string
  orderNo: string
  userId: string
  userName: string
  items: OrderItem[]
  totalAmount: number
  discountAmount: number
  payAmount: number
  status: OrderStatus
  payMethod: 'wechat' | 'alipay' | 'bank' | 'cash'
  remark: string
  createdAt: string
  paidAt?: string
  cancelledAt?: string
}

export interface OrderItem {
  productId: string
  productName: string
  price: number
  quantity: number
  subtotal: number
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipping'
  | 'completed'
  | 'cancelled'
  | 'refunded'

export interface OrderQueryParams {
  status?: OrderStatus
  dateRange?: [string, string]
  keyword?: string
}
```

**packages/shared-types/src/common.ts**

```typescript
export interface MenuItem {
  key: string
  label: string
  icon?: string
  path?: string
  children?: MenuItem[]
  roles?: string[]
  hidden?: boolean
}

export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  content: string
  read: boolean
  createdAt: string
}

export interface UploadFile {
  uid: string
  name: string
  status: 'uploading' | 'done' | 'error'
  url?: string
  percent?: number
}

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}
```

**packages/shared-types/src/index.ts**

```typescript
export * from './api'
export * from './user'
export * from './order'
export * from './common'
```

### 4.2 shared-utils

**packages/shared-utils/package.json**

```json
{
  "name": "@project/shared-utils",
  "version": "1.0.0",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts --clean",
    "dev": "tsup src/index.ts --format esm,cjs --dts --watch"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "dayjs": "^1.11.0",
    "mitt": "^3.0.0",
    "js-cookie": "^3.0.0",
    "@project/shared-types": "workspace:*"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "@types/js-cookie": "^3.0.0",
    "typescript": "^5.3.0"
  }
}
```

**packages/shared-utils/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src" },
  "include": ["src"]
}
```

**packages/shared-utils/src/request.ts**

```typescript
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '@project/shared-types'

const TOKEN_KEY = 'auth_token'
const REFRESH_KEY = 'refresh_token'

export const tokenManager = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setRefresh: (token: string) => localStorage.setItem(REFRESH_KEY, token),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
  }
}

export function createRequest(config?: {
  baseURL?: string
  timeout?: number
  token?: string
}) {
  const instance = axios.create({
    baseURL: config?.baseURL || '/api',
    timeout: config?.timeout || 15000,
    headers: { 'Content-Type': 'application/json' }
  })

  let isRefreshing = false
  let pendingRequests: Function[] = []

  instance.interceptors.request.use((config) => {
    const token = config.token || tokenManager.get()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  instance.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
      const { code, message, data } = response.data
      if (code === 0 || code === 200) return data as any
      if (code === 401) {
        const refreshToken = tokenManager.getRefresh()
        if (refreshToken && !isRefreshing) {
          isRefreshing = true
          return axios
            .post('/api/auth/refresh', { refreshToken })
            .then((res) => {
              const newToken = res.data.data.token
              tokenManager.set(newToken)
              pendingRequests.forEach((cb) => cb(newToken))
              pendingRequests = []
              response.config.headers.Authorization = `Bearer ${newToken}`
              return instance(response.config)
            })
            .catch(() => {
              tokenManager.clear()
              window.location.href = '/login'
            })
            .finally(() => {
              isRefreshing = false
            })
        }
        if (isRefreshing) {
          return new Promise((resolve) => {
            pendingRequests.push((token: string) => {
              response.config.headers.Authorization = `Bearer ${token}`
              resolve(instance(response.config))
            })
          })
        }
      }
      return Promise.reject(new Error(message || '请求失败'))
    },
    (error) => Promise.reject(error)
  )
  return instance
}

export const request = createRequest()
```

**packages/shared-utils/src/storage.ts**

```typescript
export const storage = {
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const val = localStorage.getItem(key)
      if (val === null) return defaultValue ?? null
      return JSON.parse(val)
    } catch {
      return defaultValue ?? null
    }
  },
  set(key: string, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('[Storage] 写入失败', e)
    }
  },
  remove(key: string) {
    localStorage.removeItem(key)
  },
  clear() {
    localStorage.clear()
  }
}

export const session = {
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const val = sessionStorage.getItem(key)
      if (val === null) return defaultValue ?? null
      return JSON.parse(val)
    } catch {
      return defaultValue ?? null
    }
  },
  set(key: string, value: any) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('[Session] 写入失败', e)
    }
  },
  remove(key: string) {
    sessionStorage.removeItem(key)
  }
}
```

**packages/shared-utils/src/format.ts**

```typescript
import dayjs from 'dayjs'

export function formatMoney(
  amount: number,
  options?: { currency?: string; precision?: number; separator?: string }
): string {
  const { currency = '¥', precision = 2, separator = ',' } = options || {}
  const fixed = amount.toFixed(precision)
  const [int, dec] = fixed.split('.')
  const formatted = int.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return `${currency}${formatted}${dec ? '.' + dec : ''}`
}

export function formatDate(
  date: string | Date | number,
  format = 'YYYY-MM-DD HH:mm:ss'
): string {
  return dayjs(date).format(format)
}

export function timeAgo(date: string | Date): string {
  const diff = dayjs().diff(dayjs(date), 'second')
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  if (diff < 2592000) return `${Math.floor(diff / 86400)}天前`
  return dayjs(date).format('YYYY-MM-DD')
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

export function maskPhone(phone: string): string {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

export function maskIdCard(id: string): string {
  return id.replace(/(\d{4})\d{10}(\d{4})/, '$1**********$2')
}
```

**packages/shared-utils/src/validate.ts**

```typescript
export function isPhone(value: string): boolean {
  return /^1[3-9]\d{9}$/.test(value)
}

export function isEmail(value: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
}

export function isIdCard(value: string): boolean {
  return /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/.test(
    value
  )
}

export function isUrl(value: string): boolean {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

export function checkPasswordStrength(password: string): {
  score: number
  label: string
} {
  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++
  const labels = ['极弱', '弱', '一般', '强', '非常强']
  return { score, label: labels[score] }
}

export function createRules() {
  return {
    required: (message = '此项为必填') => ({
      required: true,
      message,
      trigger: 'blur'
    }),
    phone: (message = '请输入正确的手机号') => ({
      validator: (_rule: any, value: string) => isPhone(value),
      message,
      trigger: 'blur'
    }),
    email: (message = '请输入正确的邮箱') => ({
      validator: (_rule: any, value: string) => isEmail(value),
      message,
      trigger: 'blur'
    }),
    maxLength: (max: number, message?: string) => ({
      max,
      message: message || `最多输入${max}个字符`,
      trigger: 'blur'
    })
  }
}
```

**packages/shared-utils/src/event-bus.ts**

```typescript
import mitt from 'mitt'

type EventType =
  | 'user:login'
  | 'user:logout'
  | 'user:info-updated'
  | 'order:created'
  | 'order:status-changed'
  | 'theme:changed'
  | 'route:navigate'
  | 'modal:open'
  | 'refresh:list'

type EventPayload = {
  'user:login': { token: string; user: any }
  'user:logout': void
  'user:info-updated': { user: any }
  'order:created': { orderId: string; amount: number }
  'order:status-changed': { orderId: string; status: string }
  'theme:changed': { theme: 'light' | 'dark' }
  'route:navigate': { path: string; query?: Record<string, string> }
  'modal:open': { type: string; data: any }
  'refresh:list': { source: string }
}

type EventMap = { [K in EventType]: EventPayload[K] }

const bus = mitt<EventMap>()

if (typeof window !== 'undefined') {
  ;(window as any).__WUJIE_BUS = bus
}

export type { EventType, EventPayload }
export default bus
```

**packages/shared-utils/src/bridge.ts**

```typescript
declare const __WUJIE: { props: Record<string, any>; bus: any }

export function getProps(): Record<string, any> {
  return (typeof __WUJIE !== 'undefined' && __WUJIE?.props) || {}
}

export function getUser() {
  return getProps().user || null
}

export function getBaseApi() {
  return getProps().baseApi || ''
}

export function getToken() {
  return getProps().token || ''
}

export function navigateTo(path: string) {
  const onNavigate = getProps().onNavigate
  if (typeof onNavigate === 'function') onNavigate(path)
}

export function notifyMain(type: string, payload?: any) {
  const onMessage = getProps().onMessage
  if (typeof onMessage === 'function') onMessage(type, payload)
}

export function showToast(message: string, type = 'success') {
  notifyMain('toast', { message, type })
}

export function showModal(message: string) {
  notifyMain('modal', { message })
}
```

**packages/shared-utils/src/index.ts**

```typescript
export { createRequest, request, tokenManager } from './request'
export { storage, session } from './storage'
export {
  formatMoney,
  formatDate,
  timeAgo,
  formatFileSize,
  maskPhone,
  maskIdCard
} from './format'
export {
  isPhone,
  isEmail,
  isIdCard,
  isUrl,
  checkPasswordStrength,
  createRules
} from './validate'
export { default as bus } from './event-bus'
export type { EventType, EventPayload } from './event-bus'
export {
  getProps,
  getUser,
  getBaseApi,
  getToken,
  navigateTo,
  notifyMain,
  showToast,
  showModal
} from './bridge'
```

### 4.3 shared-ui

**packages/shared-ui/package.json**

```json
{
  "name": "@project/shared-ui",
  "version": "1.0.0",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts --vue",
    "dev": "tsup src/index.ts --format esm,cjs --dts --vue --watch"
  },
  "dependencies": {
    "@project/shared-utils": "workspace:*",
    "@project/shared-types": "workspace:*"
  },
  "peerDependencies": { "vue": "^3.4.0" },
  "devDependencies": {
    "tsup": "^8.0.0",
    "vue": "^3.4.0",
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "^5.3.0"
  }
}
```

**packages/shared-ui/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src" },
  "include": ["src"],
  "vueCompilerOptions": { "target": 3.4 }
}
```

**packages/shared-ui/src/PageContainer/index.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="title || $slots.header" class="page-header">
      <div class="page-header-left">
        <h2 v-if="title" class="page-title">{{ title }}</h2>
        <p v-if="description" class="page-desc">{{ description }}</p>
        <slot name="header" />
      </div>
      <div class="page-header-right">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="breadcrumbs.length" class="page-breadcrumb">
      <span
        v-for="(item, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
      >
        <a v-if="item.path" @click="$emit('navigate', item.path)">{{
          item.label
        }}</a>
        <span v-else>{{ item.label }}</span>
        <span v-if="index < breadcrumbs.length - 1" class="separator"
          >/</span
        >
      </span>
    </div>
    <div class="page-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Breadcrumb {
  label: string
  path?: string
}
withDefaults(
  defineProps<{
    title?: string
    description?: string
    breadcrumbs?: Breadcrumb[]
  }>(),
  { breadcrumbs: () => [] }
)
defineEmits<{ navigate: [path: string] }>()
</script>

<style scoped>
.page-container {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  min-height: calc(100vh - 160px);
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}
.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}
.page-desc {
  margin: 4px 0 0;
  font-size: 14px;
  color: #999;
}
.page-breadcrumb {
  margin-bottom: 16px;
  font-size: 14px;
  color: #999;
}
.breadcrumb-item a {
  color: #1677ff;
  cursor: pointer;
}
.separator {
  margin: 0 8px;
  color: #d9d9d9;
}
</style>
```

**packages/shared-ui/src/StatusTag/index.vue**

```vue
<template>
  <span :class="['status-tag', `status-${type}`]">
    <span class="dot" />{{ label }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  type: 'success' | 'warning' | 'error' | 'default' | 'processing'
}>()
</script>

<style scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  font-size: 13px;
  border-radius: 4px;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.status-success {
  color: #52c41a;
  background: #f6ffed;
}
.status-success .dot {
  background: #52c41a;
}
.status-warning {
  color: #faad14;
  background: #fffbe6;
}
.status-warning .dot {
  background: #faad14;
}
.status-error {
  color: #ff4d4f;
  background: #fff2f0;
}
.status-error .dot {
  background: #ff4d4f;
}
.status-processing {
  color: #1677ff;
  background: #e6f4ff;
}
.status-processing .dot {
  background: #1677ff;
  animation: pulse 1.2s infinite;
}
.status-default {
  color: #999;
  background: #f5f5f5;
}
.status-default .dot {
  background: #999;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}
</style>
```

**packages/shared-ui/src/DataTable/index.vue**

```vue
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
            :key="row[rowKey] || index"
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
```

**packages/shared-ui/src/Loading/index.vue**

```vue
<template>
  <div v-if="visible" class="loading-overlay">
    <div class="loading-box">
      <div class="spinner" />
      <p v-if="message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean; message?: string }>()
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.loading-box {
  text-align: center;
}
.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.loading-box p {
  margin: 0;
  font-size: 14px;
  color: #666;
}
</style>
```

**packages/shared-ui/src/index.ts**

```typescript
import PageContainer from './PageContainer/index.vue'
import StatusTag from './StatusTag/index.vue'
import DataTable from './DataTable/index.vue'
import Loading from './Loading/index.vue'
import type { App } from 'vue'

export { PageContainer, StatusTag, DataTable, Loading }

export default {
  install(app: App) {
    app.component('PageContainer', PageContainer)
    app.component('StatusTag', StatusTag)
    app.component('DataTable', DataTable)
    app.component('Loading', Loading)
  }
}
```

### 4.4 shared-api

**packages/shared-api/package.json**

```json
{
  "name": "@project/shared-api",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts --clean",
    "dev": "tsup src/index.ts --format esm,cjs --dts --watch"
  },
  "dependencies": {
    "@project/shared-utils": "workspace:*",
    "@project/shared-types": "workspace:*"
  },
  "devDependencies": { "tsup": "^8.0.0", "typescript": "^5.3.0" }
}
```

**packages/shared-api/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src" },
  "include": ["src"]
}
```

**packages/shared-api/src/order.ts**

```typescript
import { request } from '@project/shared-utils'
import type {
  OrderInfo,
  OrderQueryParams,
  PaginatedData
} from '@project/shared-types'

export const orderApi = {
  getList(params: OrderQueryParams) {
    return request.get<any, PaginatedData<OrderInfo>>('/order/list', { params })
  },
  getDetail(id: string) {
    return request.get<any, OrderInfo>(`/order/${id}`)
  },
  create(data: Partial<OrderInfo>) {
    return request.post('/order', data)
  },
  update(id: string, data: Partial<OrderInfo>) {
    return request.put(`/order/${id}`, data)
  },
  cancel(id: string) {
    return request.post(`/order/${id}/cancel`)
  },
  refund(id: string) {
    return request.post(`/order/${id}/refund`)
  },
  export(params: OrderQueryParams) {
    return request.get('/order/export', { params, responseType: 'blob' })
  }
}
```

**packages/shared-api/src/user.ts**

```typescript
import { request } from '@project/shared-utils'
import type {
  UserInfo,
  LoginParams,
  LoginResult,
  PaginatedData,
  PaginationParams
} from '@project/shared-types'

export const userApi = {
  login(data: LoginParams) {
    return request.post<any, LoginResult>('/auth/login', data)
  },
  logout() {
    return request.post('/auth/logout')
  },
  getUserInfo() {
    return request.get<any, UserInfo>('/user/info')
  },
  getList(
    params: PaginationParams & { keyword?: string; role?: string }
  ) {
    return request.get<any, PaginatedData<UserInfo>>('/user/list', { params })
  },
  getDetail(id: string) {
    return request.get<any, UserInfo>(`/user/${id}`)
  },
  create(data: Partial<UserInfo>) {
    return request.post('/user', data)
  },
  update(id: string, data: Partial<UserInfo>) {
    return request.put(`/user/${id}`, data)
  },
  delete(id: string) {
    return request.delete(`/user/${id}`)
  },
  resetPassword(id: string) {
    return request.post(`/user/${id}/reset-password`)
  }
}
```

**packages/shared-api/src/dashboard.ts**

```typescript
import { request } from '@project/shared-utils'

export interface DashboardOverview {
  todayOrders: number
  todayAmount: number
  totalUsers: number
  activeUsers: number
  pendingOrders: number
  completionRate: number
}

export interface ChartData {
  labels: string[]
  values: number[]
}

export const dashboardApi = {
  getOverview() {
    return request.get<any, DashboardOverview>('/dashboard/overview')
  },
  getOrderTrend(days = 7) {
    return request.get<any, ChartData>('/dashboard/order-trend', {
      params: { days }
    })
  },
  getRevenueTrend(days = 30) {
    return request.get<any, ChartData>('/dashboard/revenue-trend', {
      params: { days }
    })
  },
  getUserGrowth(days = 30) {
    return request.get<any, ChartData>('/dashboard/user-growth', {
      params: { days }
    })
  }
}
```

**packages/shared-api/src/index.ts**

```typescript
export { orderApi } from './order'
export { userApi } from './user'
export { dashboardApi } from './dashboard'
export type { DashboardOverview, ChartData } from './dashboard'
```

### 4.5 shared-store

**packages/shared-store/package.json**

```json
{
  "name": "@project/shared-store",
  "version": "1.0.0",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts --clean",
    "dev": "tsup src/index.ts --format esm,cjs --dts --watch"
  },
  "dependencies": { "vue": "^3.4.0" },
  "devDependencies": { "tsup": "^8.0.0", "typescript": "^5.3.0" }
}
```

**packages/shared-store/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src" },
  "include": ["src"]
}
```

**packages/shared-store/src/index.ts**

```typescript
import { reactive, watch, toRaw } from 'vue'

interface GlobalState {
  user: {
    id: string
    name: string
    role: string
    token: string
    avatar: string
  } | null
  app: {
    name: string
    version: string
    theme: 'light' | 'dark'
    locale: 'zh-CN' | 'en-US'
    collapsed: boolean
  }
  breadcrumbs: Array<{ label: string; path?: string }>
  loading: { global: boolean; message?: string }
  notifications: { count: number; items: any[] }
}

const defaultState: GlobalState = {
  user: null,
  app: {
    name: '管理系统',
    version: '1.0.0',
    theme: 'light',
    locale: 'zh-CN',
    collapsed: false
  },
  breadcrumbs: [],
  loading: { global: false },
  notifications: { count: 0, items: [] }
}

const state = reactive<GlobalState>(JSON.parse(JSON.stringify(defaultState)))
const STORAGE_KEY = '__wujie_global_state__'

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toRaw(state)))
  } catch (e) {
    console.warn('[SharedStore] 持久化失败', e)
  }
}

function restore() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) Object.assign(state, JSON.parse(saved))
  } catch (e) {
    console.warn('[SharedStore] 恢复失败', e)
  }
}

watch(() => state.user, persist, { deep: true })
watch(() => state.app.theme, persist)
watch(() => state.app.collapsed, persist)

export const globalStore = {
  state,
  setUser(user: GlobalState['user']) {
    state.user = user
  },
  clearUser() {
    state.user = null
  },
  isLoggedIn() {
    return !!state.user?.token
  },
  setTheme(theme: 'light' | 'dark') {
    state.app.theme = theme
    document.documentElement.setAttribute('data-theme', theme)
  },
  toggleTheme() {
    globalStore.setTheme(state.app.theme === 'light' ? 'dark' : 'light')
  },
  toggleSidebar() {
    state.app.collapsed = !state.app.collapsed
  },
  setBreadcrumbs(crumbs: GlobalState['breadcrumbs']) {
    state.breadcrumbs = crumbs
  },
  showLoading(message = '加载中...') {
    state.loading.global = true
    state.loading.message = message
  },
  hideLoading() {
    state.loading.global = false
    state.loading.message = undefined
  },
  setNotifications(data: { count: number; items: any[] }) {
    state.notifications = data
  },
  reset() {
    Object.assign(state, JSON.parse(JSON.stringify(defaultState)))
  },
  init() {
    restore()
    if (state.app.theme) {
      document.documentElement.setAttribute('data-theme', state.app.theme)
    }
  }
}

if (typeof window !== 'undefined') {
  ;(window as any).__WUJIE_STORE = globalStore
}

export default globalStore
```

## 五、主应用

### 5.1 apps/main/package.json

```json
{
  "name": "main",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "vite --port 3000",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "wujie-vue3": "^1.0.0",
    "@project/shared-utils": "workspace:*",
    "@project/shared-ui": "workspace:*",
    "@project/shared-store": "workspace:*",
    "@project/shared-api": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0",
    "typescript": "^5.3.0"
  }
}
```

### 5.2 apps/main/tsconfig.json

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src", "src/**/*.vue"],
  "references": [
    { "path": "../../packages/shared-types" },
    { "path": "../../packages/shared-utils" },
    { "path": "../../packages/shared-ui" }
  ]
}
```

### 5.3 apps/main/vite.config.ts

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: {
    port: 3000,
    headers: { 'Access-Control-Allow-Origin': '*' },
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } }
  }
})
```

### 5.4 apps/main/src/env.d.ts

```typescript
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare const __WUJIE_MOUNT: () => void
declare const __WUJIE_UNMOUNT: () => void
declare const __WUJIE: any

interface Window {
  __POWERED_BY_WUJIE__?: boolean
  __WUJIE_BUS?: any
  __WUJIE_STORE?: any
}
```

### 5.5 apps/main/src/main.ts

```typescript
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import WujieVue from 'wujie-vue3'
import { globalStore } from '@project/shared-store'
import './styles/global.css'

const app = createApp(App)
app.use(router)
app.use(WujieVue)
globalStore.init()
app.mount('#app')
```

### 5.6 apps/main/src/wujieConfig.ts

```typescript
export interface SubAppConfig {
  name: string
  path: string
  url: string
  alive?: boolean
  props?: Record<string, any>
}

export const subApps: SubAppConfig[] = [
  {
    name: 'app-order',
    path: '/order',
    url: import.meta.env.VITE_ORDER_URL || 'http://localhost:3001',
    alive: true,
    props: { baseApi: '/api/order' }
  },
  {
    name: 'app-user',
    path: '/user',
    url: import.meta.env.VITE_USER_URL || 'http://localhost:3002',
    alive: true,
    props: { baseApi: '/api/user' }
  },
  {
    name: 'app-dashboard',
    path: '/dashboard',
    url: import.meta.env.VITE_DASHBOARD_URL || 'http://localhost:3003',
    alive: false,
    props: { baseApi: '/api/dashboard' }
  }
]
```

### 5.7 apps/main/src/router/index.ts

```typescript
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    {
      path: '/home',
      name: 'Home',
      component: () => import('@/views/Home.vue')
    },
    {
      path: '/order/:pathMatch(.*)*',
      name: 'Order',
      component: () => import('@/views/SubApp.vue'),
      meta: { subApp: 'app-order' }
    },
    {
      path: '/user/:pathMatch(.*)*',
      name: 'User',
      component: () => import('@/views/SubApp.vue'),
      meta: { subApp: 'app-user' }
    },
    {
      path: '/dashboard/:pathMatch(.*)*',
      name: 'Dashboard',
      component: () => import('@/views/SubApp.vue'),
      meta: { subApp: 'app-dashboard' }
    }
  ]
})

export default router
```

### 5.8 apps/main/src/views/SubApp.vue

```vue
<template>
  <WujieVue
    v-if="subAppConfig"
    :width="width"
    :height="height"
    :name="subAppConfig.name"
    :url="subAppConfig.url"
    :alive="subAppConfig.alive"
    :props="mergedProps"
    :sync="true"
    @load="onLoad"
    @error="onError"
  />
  <div v-else class="sub-app-loading">
    <div class="loading-spinner" />
    <p>加载中...</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import WujieVue from 'wujie-vue3'
import { subApps } from '@/wujieConfig'
import { globalStore } from '@project/shared-store'

const route = useRoute()
const width = ref('100%')
const height = ref('calc(100vh - 60px)')

const subAppConfig = computed(() => {
  const appName = route.meta.subApp as string
  return subApps.find((app) => app.name === appName)
})

const mergedProps = computed(() => {
  const baseProps = subAppConfig.value?.props || {}
  return {
    ...baseProps,
    user: globalStore.state.user,
    token: globalStore.state.user?.token,
    theme: globalStore.state.app.theme,
    onNavigate: (path: string) => {
      const prefix = `/${subAppConfig.value?.name.replace('app-', '')}`
      if (path.startsWith(prefix)) return
      window.location.href = path
    },
    onMessage: (type: string, payload: any) => {
      switch (type) {
        case 'toast':
          console.log(`[Toast] ${payload.message}`)
          break
        case 'refresh':
          console.log(`[Refresh] ${JSON.stringify(payload)}`)
          break
      }
    }
  }
})

const onLoad = (appWindow: Window) => {
  console.log(`[主应用] ${subAppConfig.value?.name} 加载完成`)
}
const onError = (e: Error) => {
  console.error('[主应用] 子应用加载失败', e)
}
</script>

<style scoped>
.sub-app-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 120px);
  color: #999;
}
.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
```

### 5.9 apps/main/src/views/Home.vue

```vue
<template>
  <div class="home">
    <h1>欢迎使用微前端管理系统</h1>
    <div class="quick-links">
      <router-link to="/dashboard" class="link-card">
        <h3>仪表盘</h3>
        <p>查看数据概览</p>
      </router-link>
      <router-link to="/order" class="link-card">
        <h3>订单管理</h3>
        <p>管理所有订单</p>
      </router-link>
      <router-link to="/user" class="link-card">
        <h3>用户管理</h3>
        <p>管理系统用户</p>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding: 40px;
  text-align: center;
}
.home h1 {
  margin-bottom: 40px;
  font-size: 28px;
  color: #1a1a1a;
}
.quick-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  max-width: 900px;
  margin: 0 auto;
}
.link-card {
  padding: 32px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  text-decoration: none;
  transition: all 0.3s;
}
.link-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}
.link-card h3 {
  margin: 0 0 8px;
  color: #1a1a1a;
}
.link-card p {
  margin: 0;
  color: #999;
  font-size: 14px;
}
</style>
```

### 5.10 apps/main/src/layouts/MainLayout.vue

```vue
<template>
  <div class="layout">
    <AppSidebar />
    <div class="layout-right">
      <AppHeader />
      <main class="layout-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.layout-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.layout-main {
  flex: 1;
  padding: 24px;
  background: #f5f5f5;
  overflow: auto;
}
</style>
```

### 5.11 apps/main/src/layouts/AppHeader.vue

```vue
<template>
  <header class="app-header">
    <div class="header-left">
      <span class="breadcrumb">
        <template
          v-for="(item, index) in store.state.breadcrumbs"
          :key="index"
        >
          <span>{{ item.label }}</span>
          <span v-if="index < store.state.breadcrumbs.length - 1">
            /
          </span>
        </template>
      </span>
    </div>
    <div class="header-right">
      <button class="theme-btn" @click="store.toggleTheme()">
        {{ store.state.app.theme === 'light' ? '深色' : '浅色' }}
      </button>
      <span class="user-name">{{
        store.state.user?.name || '未登录'
      }}</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import { globalStore as store } from '@project/shared-store'
</script>

<style scoped>
.app-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}
.breadcrumb {
  font-size: 14px;
  color: #999;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
.theme-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}
.user-name {
  font-size: 14px;
  color: #1a1a1a;
}
</style>
```

### 5.12 apps/main/src/layouts/AppSidebar.vue

```vue
<template>
  <aside :class="['sidebar', { collapsed: store.state.app.collapsed }]">
    <div class="logo">
      <span v-if="!store.state.app.collapsed">管理系统</span>
      <span v-else>MS</span>
    </div>
    <nav class="menu">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="menu-item"
      >
        <span class="icon">{{ item.icon }}</span>
        <span v-if="!store.state.app.collapsed" class="label">{{
          item.label
        }}</span>
      </router-link>
    </nav>
    <button class="toggle-btn" @click="store.toggleSidebar()">
      {{ store.state.app.collapsed ? '展开' : '收起' }}
    </button>
  </aside>
</template>

<script setup lang="ts">
import { globalStore as store } from '@project/shared-store'

const menuItems = [
  { path: '/dashboard', label: '仪表盘', icon: '📊' },
  { path: '/order', label: '订单管理', icon: '📦' },
  { path: '/user', label: '用户管理', icon: '👥' }
]
</script>

<style scoped>
.sidebar {
  width: 220px;
  background: #001529;
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}
.sidebar.collapsed {
  width: 64px;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.menu {
  flex: 1;
  padding: 12px 0;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  transition: all 0.2s;
}
.menu-item:hover,
.menu-item.router-link-active {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}
.icon {
  font-size: 16px;
}
.label {
  font-size: 14px;
}
.toggle-btn {
  padding: 12px;
  background: none;
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  font-size: 13px;
}
</style>
```

### 5.13 apps/main/src/App.vue

```vue
<template>
  <MainLayout />
</template>

<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout.vue'
</script>
```

### 5.14 apps/main/src/styles/global.css

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
html,
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #1a1a1a;
  background: #f5f5f5;
  -webkit-font-smoothing: antialiased;
}
a {
  text-decoration: none;
  color: inherit;
}
button {
  font-family: inherit;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
```

## 六、子应用

### 6.1 app-order

**apps/app-order/package.json**

```json
{
  "name": "app-order",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "vite --port 3001",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "@project/shared-utils": "workspace:*",
    "@project/shared-ui": "workspace:*",
    "@project/shared-api": "workspace:*",
    "@project/shared-store": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0",
    "typescript": "^5.3.0"
  }
}
```

**apps/app-order/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: 'http://localhost:3001/',
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: { port: 3001, headers: { 'Access-Control-Allow-Origin': '*' } }
})
```

**apps/app-order/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src", "src/**/*.vue"]
}
```

**apps/app-order/src/main.ts**

```typescript
import {
  createApp,
  createRouter,
  createWebHistory,
  createWebHashHistory
} from 'vue'
import App from './App.vue'
import routes from './router'
import './styles/global.css'

let app: ReturnType<typeof createApp> | null = null

function standaloneRender() {
  app = createApp(App)
  const router = createRouter({ history: createWebHashHistory(), routes })
  app.use(router)
  app.mount('#app')
}

function wujieRender() {
  app = createApp(App)
  const prefix = __WUJIE?.props?.prefix || '/order'
  const router = createRouter({
    history: createWebHistory(prefix),
    routes
  })
  app.use(router)
  __WUJIE_MOUNT = () => {
    app!.mount('#app')
  }
  __WUJIE_UNMOUNT = () => {
    app?.unmount()
    app = null
  }
}

if (window.__POWERED_BY_WUJIE__) {
  wujieRender()
} else {
  standaloneRender()
}
```

**apps/app-order/src/router/index.ts**

```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/order/list' },
  {
    path: '/order/list',
    name: 'OrderList',
    component: () => import('../views/OrderList.vue')
  },
  {
    path: '/order/detail/:id',
    name: 'OrderDetail',
    component: () => import('../views/OrderDetail.vue')
  }
]

export default routes
```

**apps/app-order/src/App.vue**

```vue
<template>
  <router-view />
</template>
```

**apps/app-order/src/env.d.ts**

```typescript
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare const __WUJIE_MOUNT: () => void
declare const __WUJIE_UNMOUNT: () => void
declare const __WUJIE: any

interface Window {
  __POWERED_BY_WUJIE__?: boolean
  __WUJIE_BUS?: any
  __WUJIE_STORE?: any
}
```

**apps/app-order/src/views/OrderList.vue**

```vue
<template>
  <PageContainer
    title="订单管理"
    description="查看和管理所有订单"
    :breadcrumbs="[
      { label: '首页', path: '/' },
      { label: '订单管理' }
    ]"
    @navigate="handleNavigate"
  >
    <template #actions>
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
          :label="statusMap[value]?.label"
          :type="statusMap[value]?.type"
        />
      </template>
      <template #cell-totalAmount="{ value }">
        {{ formatMoney(value) }}
      </template>
      <template #cell-createdAt="{ value }">
        {{ formatDate(value, 'YYYY-MM-DD HH:mm') }}
      </template>
    </DataTable>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { PageContainer, StatusTag, DataTable } from '@project/shared-ui'
import { formatMoney, formatDate, navigateTo } from '@project/shared-utils'
import { orderApi } from '@project/shared-api'
import { globalStore } from '@project/shared-store'
import type { OrderInfo, OrderStatus } from '@project/shared-types'

const loading = ref(false)
const keyword = ref('')
const statusFilter = ref('')
const orderList = ref<OrderInfo[]>([])
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const columns = [
  { key: 'orderNo', title: '订单号', width: '180px' },
  { key: 'userName', title: '用户', width: '120px' },
  {
    key: 'totalAmount',
    title: '金额',
    width: '120px',
    align: 'right' as const
  },
  { key: 'status', title: '状态', width: '120px' },
  { key: 'createdAt', title: '创建时间', width: '180px' }
]

const statusMap: Record<OrderStatus, { label: string; type: string }> = {
  pending: { label: '待支付', type: 'warning' },
  paid: { label: '已支付', type: 'processing' },
  shipping: { label: '配送中', type: 'processing' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'error' },
  refunded: { label: '已退款', type: 'default' }
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const data = await orderApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: keyword.value,
      status: (statusFilter.value as OrderStatus) || undefined
    })
    orderList.value = data.list
    pagination.total = data.total
  } finally {
    loading.value = false
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchOrders()
}
const handleNavigate = (path: string) => {
  navigateTo(path)
}
const handleExport = () => {
  console.log('导出订单')
}

onMounted(() => {
  globalStore.setBreadcrumbs([
    { label: '首页', path: '/' },
    { label: '订单管理' }
  ])
  fetchOrders()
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
```

**apps/app-order/src/views/OrderDetail.vue**

```vue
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
              :label="order.status"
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
import type { OrderInfo } from '@project/shared-types'

const route = useRoute()
const loading = ref(false)
const order = ref<OrderInfo | null>(null)

const fetchDetail = async () => {
  loading.value = true
  try {
    order.value = await orderApi.getDetail(route.params.id as string)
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
```

**apps/app-order/src/styles/global.css**

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #1a1a1a;
  background: #f5f5f5;
}
```

### 6.2 app-user

**apps/app-user/package.json**

```json
{
  "name": "app-user",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "vite --port 3002",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "@project/shared-utils": "workspace:*",
    "@project/shared-ui": "workspace:*",
    "@project/shared-api": "workspace:*",
    "@project/shared-store": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0",
    "typescript": "^5.3.0"
  }
}
```

**apps/app-user/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: 'http://localhost:3002/',
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: { port: 3002, headers: { 'Access-Control-Allow-Origin': '*' } }
})
```

**apps/app-user/src/main.ts**

```typescript
import {
  createApp,
  createRouter,
  createWebHistory,
  createWebHashHistory
} from 'vue'
import App from './App.vue'
import routes from './router'
import './styles/global.css'

let app: ReturnType<typeof createApp> | null = null

function standaloneRender() {
  app = createApp(App)
  const router = createRouter({ history: createWebHashHistory(), routes })
  app.use(router)
  app.mount('#app')
}

function wujieRender() {
  app = createApp(App)
  const prefix = __WUJIE?.props?.prefix || '/user'
  const router = createRouter({
    history: createWebHistory(prefix),
    routes
  })
  app.use(router)
  __WUJIE_MOUNT = () => {
    app!.mount('#app')
  }
  __WUJIE_UNMOUNT = () => {
    app?.unmount()
    app = null
  }
}

if (window.__POWERED_BY_WUJIE__) {
  wujieRender()
} else {
  standaloneRender()
}
```

**apps/app-user/src/router/index.ts**

```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/user/list' },
  {
    path: '/user/list',
    name: 'UserList',
    component: () => import('../views/UserList.vue')
  },
  {
    path: '/user/detail/:id',
    name: 'UserDetail',
    component: () => import('../views/UserDetail.vue')
  }
]

export default routes
```

**apps/app-user/src/App.vue**

```vue
<template>
  <router-view />
</template>
```

**apps/app-user/src/views/UserList.vue**

```vue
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
          :label="roleMap[value]"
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
```

**apps/app-user/src/views/UserDetail.vue**

```vue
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
```

### 6.3 app-dashboard

**apps/app-dashboard/package.json**

```json
{
  "name": "app-dashboard",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "vite --port 3003",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "@project/shared-utils": "workspace:*",
    "@project/shared-ui": "workspace:*",
    "@project/shared-api": "workspace:*",
    "@project/shared-store": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0",
    "typescript": "^5.3.0"
  }
}
```

**apps/app-dashboard/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: 'http://localhost:3003/',
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: { port: 3003, headers: { 'Access-Control-Allow-Origin': '*' } }
})
```

**apps/app-dashboard/src/main.ts**

```typescript
import {
  createApp,
  createRouter,
  createWebHistory,
  createWebHashHistory
} from 'vue'
import App from './App.vue'
import routes from './router'
import './styles/global.css'

let app: ReturnType<typeof createApp> | null = null

function standaloneRender() {
  app = createApp(App)
  const router = createRouter({ history: createWebHashHistory(), routes })
  app.use(router)
  app.mount('#app')
}

function wujieRender() {
  app = createApp(App)
  const prefix = __WUJIE?.props?.prefix || '/dashboard'
  const router = createRouter({
    history: createWebHistory(prefix),
    routes
  })
  app.use(router)
  __WUJIE_MOUNT = () => {
    app!.mount('#app')
  }
  __WUJIE_UNMOUNT = () => {
    app?.unmount()
    app = null
  }
}

if (window.__POWERED_BY_WUJIE__) {
  wujieRender()
} else {
  standaloneRender()
}
```

**apps/app-dashboard/src/router/index.ts**

```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard/overview' },
  {
    path: '/dashboard/overview',
    name: 'DashboardOverview',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/dashboard/analytics',
    name: 'Analytics',
    component: () => import('../views/Analytics.vue')
  }
]

export default routes
```

**apps/app-dashboard/src/App.vue**

```vue
<template>
  <router-view />
</template>
```

**apps/app-dashboard/src/views/Dashboard.vue**

```vue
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
import { reactive, onMounted } from 'vue'
import { PageContainer } from '@project/shared-ui'
import {
  formatMoney,
  navigateTo,
  bus
} from '@project/shared-utils'
import {
  dashboardApi,
  type DashboardOverview
} from '@project/shared-api'
import { globalStore } from '@project/shared-store'

const overview = reactive<DashboardOverview>({
  todayOrders: 0,
  todayAmount: 0,
  totalUsers: 0,
  activeUsers: 0,
  pendingOrders: 0,
  completionRate: 0
})

const fetchOverview = async () => {
  const data = await dashboardApi.getOverview()
  Object.assign(overview, data)
}
const handleNavigate = (path: string) => {
  navigateTo(path)
}

bus.on('order:created', () => {
  fetchOverview()
})
bus.on('refresh:list', ({ source }) => {
  if (source !== 'dashboard') fetchOverview()
})

onMounted(() => {
  globalStore.setBreadcrumbs([
    { label: '首页', path: '/' },
    { label: '仪表盘' }
  ])
  fetchOverview()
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
```

**apps/app-dashboard/src/views/Analytics.vue**

```vue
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
```

## 七、部署配置

### 7.1 主应用 Dockerfile (apps/main/Dockerfile)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/ ./packages/
COPY apps/main/ ./apps/main/
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm install --frozen-lockfile
RUN pnpm --filter './packages/*' build
RUN pnpm --filter main build
FROM nginx:alpine
COPY --from=builder /app/apps/main/dist /usr/share/nginx/html
COPY apps/main/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 7.2 子应用 Dockerfile (apps/app-order/Dockerfile)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/ ./packages/
COPY apps/app-order/ ./apps/app-order/
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm install --frozen-lockfile
RUN pnpm --filter './packages/*' build
RUN pnpm --filter app-order build
FROM nginx:alpine
COPY --from=builder /app/apps/app-order/dist /usr/share/nginx/html
COPY apps/app-order/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 7.3 主应用 Nginx (apps/main/nginx.conf)

```nginx
server {
    listen 80;
    server_name example.com;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 1024;
    gzip_comp_level 6;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        root /usr/share/nginx/html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /app-order/ {
        proxy_pass http://app-order:80/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        add_header Access-Control-Allow-Origin *;
    }

    location /app-user/ {
        proxy_pass http://app-user:80/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        add_header Access-Control-Allow-Origin *;
    }

    location /app-dashboard/ {
        proxy_pass http://app-dashboard:80/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        add_header Access-Control-Allow-Origin *;
    }

    location /api/ {
        proxy_pass http://api-server:8080/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 30s;
        proxy_read_timeout 60s;
    }

    location /health {
        return 200 'ok';
        add_header Content-Type text/plain;
    }
}
```

### 7.4 子应用 Nginx (apps/app-order/nginx.conf)

```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        root /usr/share/nginx/html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    add_header Access-Control-Allow-Origin *;
    add_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
    add_header Access-Control-Allow-Headers "Content-Type, Authorization";
}
```

### 7.5 Docker Compose (docker-compose.yml)

```yaml
version: '3.8'

services:
  main-app:
    build:
      context: .
      dockerfile: apps/main/Dockerfile
    ports:
      - '80:80'
    depends_on:
      - api-server
    networks:
      - micro-frontend

  app-order:
    build:
      context: .
      dockerfile: apps/app-order/Dockerfile
    ports:
      - '8001:80'
    networks:
      - micro-frontend

  app-user:
    build:
      context: .
      dockerfile: apps/app-user/Dockerfile
    ports:
      - '8002:80'
    networks:
      - micro-frontend

  app-dashboard:
    build:
      context: .
      dockerfile: apps/app-dashboard/Dockerfile
    ports:
      - '8003:80'
    networks:
      - micro-frontend

  api-server:
    image: your-api-image:latest
    ports:
      - '8080:8080'
    environment:
      - NODE_ENV=production
    networks:
      - micro-frontend

networks:
  micro-frontend:
    driver: bridge
```

### 7.6 CI/CD (.github/workflows/deploy.yml)

```yaml
name: Deploy Micro Frontend

on:
  push:
    branches: [main]

env:
  REGISTRY: registry.example.com

jobs:
  detect-changes:
    runs-on: ubuntu-latest
    outputs:
      main: ${{ steps.changes.outputs.main }}
      order: ${{ steps.changes.outputs.order }}
      user: ${{ steps.changes.outputs.user }}
      dashboard: ${{ steps.changes.outputs.dashboard }}
      shared: ${{ steps.changes.outputs.shared }}
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 2
      - id: changes
        run: |
          echo "main=$(git diff --name-only HEAD~1 | grep -q 'apps/main\|packages' && echo true || echo false)" >> $GITHUB_OUTPUT
          echo "order=$(git diff --name-only HEAD~1 | grep -q 'apps/app-order\|packages' && echo true || echo false)" >> $GITHUB_OUTPUT
          echo "user=$(git diff --name-only HEAD~1 | grep -q 'apps/app-user\|packages' && echo true || echo false)" >> $GITHUB_OUTPUT
          echo "dashboard=$(git diff --name-only HEAD~1 | grep -q 'apps/app-dashboard\|packages' && echo true || echo false)" >> $GITHUB_OUTPUT
          echo "shared=$(git diff --name-only HEAD~1 | grep -q 'packages' && echo true || echo false)" >> $GITHUB_OUTPUT

  build:
    needs: detect-changes
    runs-on: ubuntu-latest
    strategy:
      matrix:
        include:
          - app: main
            path: apps/main
          - app: app-order
            path: apps/app-order
          - app: app-user
            path: apps/app-user
          - app: app-dashboard
            path: apps/app-dashboard
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter './packages/*' build
      - run: pnpm --filter ${{ matrix.app }} build
      - uses: actions/upload-artifact@v4
        with:
          name: ${{ matrix.app }}-dist
          path: ${{ matrix.path }}/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_PASSWORD }}
      - name: Build and Push
        run: |
          for app in main app-order app-user app-dashboard; do
            docker build -t ${{ env.REGISTRY }}/${app}:${{ github.sha }} -f apps/${app}/Dockerfile .
            docker push ${{ env.REGISTRY }}/${app}:${{ github.sha }}
          done
      - name: Deploy
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SERVER_KEY }}
          script: |
            cd /opt/micro-frontend
            docker-compose pull
            docker-compose up -d --remove-orphans
```

## 八、启动与开发

```bash
# 1. 安装依赖
pnpm install

# 2. 构建共享包
pnpm build:shared

# 3. 启动所有应用
pnpm dev

# 4. 或者单独启动
pnpm dev:main          # localhost:3000
pnpm dev:order         # localhost:3001
pnpm dev:user          # localhost:3002
pnpm dev:dashboard     # localhost:3003

# 5. 构建
pnpm build

# 6. 类型检查
pnpm type-check

# 7. 清理
pnpm clean
```

## 九、依赖关系

```
@project/shared-types
    |
    v
@project/shared-utils --> axios, dayjs, mitt, js-cookie
    |
    v
@project/shared-api --> @project/shared-utils, @project/shared-types
    |
    v
@project/shared-ui --> @project/shared-utils, @project/shared-types
    |
    v
@project/shared-store --> vue (reactive)
    |
    v
apps/main       --> wujie-vue3, shared-*
apps/app-order  --> shared-*
apps/app-user   --> shared-*
apps/app-dashboard --> shared-*
```
