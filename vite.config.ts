import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// 三个入口：查错主应用 + 性能示例的问题版/优化版（任务一要拿真实文件跑 Lighthouse）
export default defineConfig({
  plugins: [vue()],
  base: process.env.VITE_BASE || '/',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        slow: fileURLToPath(new URL('./slow.html', import.meta.url)),
        fast: fileURLToPath(new URL('./fast.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 5173,
    // 本地开发时 /api 转给零依赖 mock（npm run api），Network 里才能看到真实的 401
    proxy: { '/api': 'http://localhost:8787' },
  },
})
