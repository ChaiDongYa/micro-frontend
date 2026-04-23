import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { resolve } from 'node:path'

const designTokensCss = resolve(__dirname, '../design-tokens/tokens.css')

export default defineConfig({
  resolve: {
    alias: {
      // 库构建时 Rollup 需能解析 workspace 子路径（与 shared-ui 将 tokens 打进 bundle 一致）
      '@project/design-tokens/tokens.css': designTokensCss
    }
  },
  plugins: [
    react(),
    dts({
      entryRoot: 'src',
      outDir: 'dist',
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      staticImport: true
    })
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ProjectSharedUIReact',
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
      formats: ['es', 'cjs']
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime']
    }
  }
})
