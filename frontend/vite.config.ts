import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Send /api requests to the backend. Set API_URL to point somewhere else.
      '/api': process.env.API_URL ?? 'http://127.0.0.1:8000',
    },
  },
})
