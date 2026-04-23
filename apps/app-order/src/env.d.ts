/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare let __WUJIE_MOUNT: () => void
declare let __WUJIE_UNMOUNT: () => void
declare const __WUJIE: { props?: { prefix?: string; [k: string]: any } }

interface Window {
  __POWERED_BY_WUJIE__?: boolean
  __WUJIE_BUS?: any
  __WUJIE_STORE?: any
}
