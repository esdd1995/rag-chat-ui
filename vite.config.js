import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// The browser talks to /api on its own origin; Vite forwards it to the
// Python API. Same origin means no CORS setup on the backend.
// Point it elsewhere with RAG_API_URL=http://host:port npm run dev
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue()],
    server: {
      proxy: { '/api': env.RAG_API_URL || 'http://localhost:8000' },
    },
    test: { environment: 'node' },
  }
})
