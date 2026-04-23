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
  | 'global-dialog:open'
  | 'global-dialog:close'
  | 'global-loading:show'
  | 'global-loading:hide'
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
  'global-dialog:open': { title: string; message?: string }
  'global-dialog:close': void
  'global-loading:show': { message?: string }
  'global-loading:hide': void
  'refresh:list': { source: string }
}

type EventMap = { [K in EventType]: EventPayload[K] }

const bus = mitt<EventMap>()

if (typeof window !== 'undefined') {
  ;(window as any).__WUJIE_BUS = bus
}

export type { EventType, EventPayload }
export default bus
