import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In local dev, the React dev server (port 5173) and the Express API (port 5000)
    // run on different ports, which the browser treats as different origins.
    // This proxy forwards any request starting with /api to the backend,
    // so the frontend code can just call fetch("/api/tasks") without worrying
    // about CORS or hardcoding a backend URL — same pattern Nginx uses in production.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
