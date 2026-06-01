import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/php': { target: 'http://localhost:8080', changeOrigin: true },
      '/parse-pdf': { target: 'http://localhost:3000', changeOrigin: true },
      '/parse': { target: 'http://localhost:3000', changeOrigin: true },
      '/health': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
})
