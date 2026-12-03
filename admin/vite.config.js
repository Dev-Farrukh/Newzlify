import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', ['VITE_', 'NEXT_PUBLIC_'])
  const rawApiUrl =
    env.VITE_API_BASE_URL || env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1'
  let proxyTarget;
  try {
    proxyTarget = new URL(rawApiUrl).origin
  } catch {
    proxyTarget = 'http://localhost:5000'
  }

  return {
    plugins: [react(), tailwindcss()],
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
