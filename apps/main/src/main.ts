import '@project/design-tokens/tokens.css'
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
