import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const pathOf = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: [
      { find: '@/lib/tour', replacement: pathOf('../packages/farolcn/src/core.ts') },
      { find: '@', replacement: pathOf('./src') },
    ],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-dev-runtime',
      'lucide-react',
      'radix-ui',
      'axe-core',
      'cn',
      'class-variance-authority',
      '@base-ui/react/button',
      '@base-ui/react/dialog',
    ],
  },
  test: {
    include: ['tests/component/**/*.test.tsx'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      screenshotFailures: false,
      viewport: { width: 800, height: 600 },
      instances: [{ browser: 'chromium' }],
    },
  },
})
