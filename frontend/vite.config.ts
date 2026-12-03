import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import ElementPlus from 'unplugin-element-plus/vite'

export default defineConfig({
  plugins: [
    vue(),
    // Element Plus on-demand import: template components resolved + styles injected,
    // explicit API imports (ElMessage/ElMessageBox) styled by unplugin-element-plus.
    AutoImport({ resolvers: [ElementPlusResolver()], dts: 'src/auto-imports.d.ts' }),
    // dts:false keeps the pre-on-demand template typing behavior (el-table slot rows
    // untyped); enabling it surfaces ~15 DefaultRow cast errors in views — a separate task.
    Components({ resolvers: [ElementPlusResolver()], dts: false }),
    ElementPlus({}),
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, proxy: { '/api': { target: 'http://127.0.0.1:8090', changeOrigin: true } } },
  build: {
    rollupOptions: {
      output: {
        // Keep the always-loaded framework stack as its own long-cached chunk,
        // separate from per-view code (views are already lazy via import.meta.glob).
        manualChunks: {
          'vendor-vue': ['vue', 'vue-router', 'pinia'],
          'vendor-axios': ['axios'],
          'vendor-echarts': ['echarts'],
        },
      },
    },
  },
})
