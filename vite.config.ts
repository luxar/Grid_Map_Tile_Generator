/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// package.json is the single source of truth for the app version (see CHANGELOG.md)
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Setting base to './' ensures assets are loaded relatively,
  // which is required for GitHub Pages project sites (e.g. username.github.io/repo-name)
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
