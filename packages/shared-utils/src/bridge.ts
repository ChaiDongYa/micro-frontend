/**
 * 无界子应用里：`$wujie.props` 为主应用传入的 props（官方推荐）。
 * `__WUJIE` 指向沙箱实例，等价数据在 `__WUJIE.provide.props`。
 */
export function getProps(): Record<string, any> {
  if (typeof window === 'undefined') return {}
  const w = window as any
  const fromDollar = w.$wujie?.props as Record<string, any> | undefined
  if (fromDollar && typeof fromDollar === 'object') return fromDollar
  const fromProvide = w.__WUJIE?.provide?.props as Record<string, any> | undefined
  if (fromProvide && typeof fromProvide === 'object') return fromProvide
  return {}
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

/** 打开主应用挂载的全局弹窗（子应用内通过无界 props.onMessage 转发到主窗口 bus） */
export function openGlobalDialog(payload: { title: string; message?: string }) {
  notifyMain('global-dialog', payload)
}

/** 主应用全屏 Loading（子应用内通过 notifyMain → 主应用 bus） */
export function showGlobalLoading(message?: string) {
  notifyMain('global-loading', { visible: true, message })
}

export function hideGlobalLoading() {
  notifyMain('global-loading', { visible: false })
}
