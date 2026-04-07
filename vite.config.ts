import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const api = 'http://localhost:8000'
const proxyPaths = [
  '/auth',
  '/health',
  '/customers',
  '/invoices',
  '/payment',
  '/return',
  '/stock',
  '/product',
  '/categories',
  '/supplier',
  '/sales',
] as const

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: Object.fromEntries(
      proxyPaths.map((path) => [
        path,
        { target: api, changeOrigin: true },
      ]),
    ),
  },
})
