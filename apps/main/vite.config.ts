import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

const r = (p: string) => resolve(__dirname, p)

export default defineConfig({
  plugins: [vue()],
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
    port: 3000,
    headers: { 'Access-Control-Allow-Origin': '*' },
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
    fs: { allow: [r('..'), r('../..'), r('../../packages')] }
  }
})
