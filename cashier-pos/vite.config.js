
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const TARGET = 'https://extras-due-mouth-bind.trycloudflare.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': {
        target: TARGET,
        changeOrigin: true,
        secure: true,
      },
      '/api': {
        target: TARGET,
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
