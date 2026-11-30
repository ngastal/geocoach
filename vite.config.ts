import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Sur GitHub Actions, GITHUB_REPOSITORY = "pseudo/nom-du-depot" : on sert l'app sous /nom-du-depot/.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]

export default defineConfig({
  base: repo ? `/${repo}/` : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: { environment: 'node' },
})
