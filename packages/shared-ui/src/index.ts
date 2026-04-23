import '@project/design-tokens/tokens.css'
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
