import { defineConfig } from 'tsdown'

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    platform: 'browser',
    target: 'es2022',
    format: 'esm',
    dts: true,
    outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
  },
  {
    entry: { tourcn: 'src/index.ts' },
    platform: 'browser',
    target: 'es2022',
    format: 'iife',
    globalName: 'tourcn',
    minify: true,
    clean: false,
    dts: false,
  },
])
