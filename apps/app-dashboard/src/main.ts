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
    const prefix = w.__WUJIE?.props?.prefix || '/dashboard'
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
