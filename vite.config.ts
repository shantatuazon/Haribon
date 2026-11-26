import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const laravel = env.LARAVEL_URL || 'http://127.0.0.1:8000'
  const payments = env.PAYMENT_SERVER_URL || 'http://localhost:4242'

  return {
    plugins: [react()],
    server: {
      // Order matters: the first matching rule wins.
      proxy: {
        // Existing Stripe payment server (server/index.js) — unchanged behaviour.
        '/api/create-payment-intent': payments,
        // Laravel CMS API, Sanctum CSRF cookie and uploaded images.
        '/api': laravel,
        '/sanctum': laravel,
        '/storage': laravel,
      },
    },
  }
})
