import { svelte } from '@sveltejs/vite-plugin-svelte'
import { playwright } from '@vitest/browser-playwright'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) }

const createBrowser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  screenshotFailures: false,
  viewport: { width: 800, height: 600 },
  instances: [{ browser: 'chromium' as const }],
})

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] },
      },
      {
        resolve: { alias },
        optimizeDeps: { include: ['axe-core'] },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.ts'],
          browser: createBrowser(),
        },
      },
      {
        plugins: [svelte()],
        optimizeDeps: {
          include: [
            'react',
            'react-dom/client',
            'vue',
            '@angular/compiler',
            '@angular/core',
            '@angular/platform-browser',
          ],
        },
        test: {
          name: 'frameworks',
          include: ['tests/frameworks/**/*.test.ts'],
          browser: createBrowser(),
        },
      },
    ],
  },
})
