import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

const r = (p: string) => resolve(__dirname, p)

export default defineConfig({
  plugins: [vue()],
  base: 'http://localhost:3003/',
  resolve: {
    alias: {
      '@': r('src'),
      '@project/shared-types': r('../../packages/shared-types/src'),
      '@project/shared-utils': r('../../packages/shared-utils/src'),
      '@project/shared-ui': r('../../packages/shared-ui/src'),
      '@project/shared-api': r('../../packages/shared-api/src'),
      '@project/shared-store': r('../../packages/shared-store/src')
    }
  },
  server: {
    port: 3003,
    headers: { 'Access-Control-Allow-Origin': '*' },
    fs: { allow: [r('..'), r('../..'), r('../../packages')] }
  },
  // 与 Wujie 反复 mount 配合：单包 CSS 减少偶发的异步 chunk 样式未再注入
  build: { cssCodeSplit: false }
})
