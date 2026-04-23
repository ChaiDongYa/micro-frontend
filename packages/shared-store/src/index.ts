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
