import { createApp } from 'vue'
import {
  createRouter,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'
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
  // Wujie 在离开子应用时调用 __WUJIE_UNMOUNT 并会清空 app；再次进入时只会调 __WUJIE_MOUNT，必须在 MOUNT 里整实例化，否则 app 为 null 白屏
  const w = window as Window & {
    __WUJIE?: { props?: { prefix?: string } }
    __WUJIE_MOUNT?: () => void
    __WUJIE_UNMOUNT?: () => void
  }
  w.__WUJIE_MOUNT = () => {
    if (app) {
      app.unmount()
      app = null
    }
    const prefix = w.__WUJIE?.props?.prefix || '/order'
    app = createApp(App)
    const router = createRouter({
      history: createWebHistory(prefix),
      routes
    })
    app.use(router)
    app.mount('#app')
  }
  w.__WUJIE_UNMOUNT = () => {
    app?.unmount()
    app = null
  }
}

if (window.__POWERED_BY_WUJIE__) {
  wujieRender()
} else {
  standaloneRender()
}
