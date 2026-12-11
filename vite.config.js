import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // '@/...' her zaman src klasörünü gösterir: import { tl } from '@/utils.js'
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
