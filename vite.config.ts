import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// On GitHub Actions, GITHUB_REPOSITORY = "user/repo-name": the app is served under /repo-name/.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]

export default defineConfig({
  base: repo ? `/${repo}/` : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: { environment: 'node' },
})
