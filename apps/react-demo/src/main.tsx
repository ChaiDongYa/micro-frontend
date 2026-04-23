import '@project/design-tokens/tokens.css'
import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

let root: Root | null = null

/**
 * React Router 的 basename 必须与「当前 window 的 location.pathname」前缀一致。
 * 无界开发态下子应用常在独立端口（如 :3004），iframe 内 pathname 为 `/`，
 * 主应用上的 `/react-demo` 只存在于父窗口，不能强行把 basename 设成 `/react-demo`，否则会报：
 * basename does not match the URL "/".
 */
function getRouterBasename(): string {
  if (typeof window === 'undefined') return '/'
  const w = window as Window & { $wujie?: { props?: { prefix?: string } } }
  const prefix = (w.$wujie?.props?.prefix ?? '/react-demo').replace(/\/$/, '') || '/react-demo'
  const { pathname } = window.location
  if (prefix !== '/' && (pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return prefix
  }
  return '/'
}

function mount(container: HTMLElement) {
  const basename = getRouterBasename()

  root = createRoot(container)
  root.render(
    <StrictMode>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </StrictMode>
  )
}

function unmount() {
  root?.unmount()
  root = null
}

const w = window as Window & {
  __POWERED_BY_WUJIE__?: boolean
  __WUJIE_MOUNT?: () => void
  __WUJIE_UNMOUNT?: () => void
}

if (w.__POWERED_BY_WUJIE__) {
  w.__WUJIE_MOUNT = () => {
    unmount()
    const el = document.getElementById('root')
    if (el) mount(el)
  }
  w.__WUJIE_UNMOUNT = () => {
    unmount()
  }
} else {
  const el = document.getElementById('root')
  if (el) mount(el)
}
