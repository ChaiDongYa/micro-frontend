/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare const __WUJIE_MOUNT: () => void
declare const __WUJIE_UNMOUNT: () => void
declare const __WUJIE: any

interface ImportMetaEnv {
  readonly VITE_REACT_DEMO_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  __POWERED_BY_WUJIE__?: boolean
  __WUJIE_BUS?: any
  __WUJIE_STORE?: any
}
