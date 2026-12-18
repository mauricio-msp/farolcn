import { createMDX } from 'fumadocs-mdx/next'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    '/**': [
      './src/examples/*.tsx',
      './src/components/ui/tour.tsx',
      './src/components/home-tour.tsx',
      './src/hooks/use-tour.ts',
      './public/skill/SKILL.md',
      './public/vanilla/index.html',
      '../packages/farolcn/src/core.ts',
    ],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default createMDX()(nextConfig)
