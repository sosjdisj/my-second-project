import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    port: 5176,
  },
  build: {
    rollupOptions: {
      output: {
        // 拆分大体积 vendor，改善缓存命中与并行加载
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'antd-vue': ['ant-design-vue', '@ant-design/icons-vue'],
          'element-plus': ['element-plus'],
        },
      },
    },
  },
})
