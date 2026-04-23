import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

const r = (p: string) => resolve(__dirname, p)

export default defineConfig({
  plugins: [react()],
  base: 'http://localhost:3004/',
  resolve: {
    alias: {
      '@project/shared-utils': r('../../packages/shared-utils/src'),
      '@project/shared-ui-react': r('../../packages/shared-ui-react/src'),
      '@project/design-tokens/tokens.css': r(
        '../../packages/design-tokens/tokens.css'
      )
    }
  },
  server: {
    port: 3004,
    headers: { 'Access-Control-Allow-Origin': '*' },
    fs: { allow: [r('..'), r('../..'), r('../../packages')] }
  },
  build: { cssCodeSplit: false }
})
