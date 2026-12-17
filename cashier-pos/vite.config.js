import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://YOUR-ERPNEXT-SITE.com',
        changeOrigin: true,
        headers: {
          Authorization: 'token API_KEY:API_SECRET',
        },
      },
    },
  },
})