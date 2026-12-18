import { mkdirSync } from 'node:fs'

import { chromium } from '@playwright/test'
import sharp from 'sharp'

import { exampleNames, examples, type Example } from '../src/lib/examples.ts'

const base = process.env.BASE_URL ?? 'http://localhost:3000'

mkdirSync('public/previews', { recursive: true })

const browser = await chromium.launch()

for (const colorScheme of ['light', 'dark'] as const) {
  const context = await browser.newContext({
    viewport: { width: 600, height: 400 },
    deviceScaleFactor: 2,
    colorScheme,
    reducedMotion: 'reduce',
  })

  const page = await context.newPage()

  for (const name of exampleNames) {
    const { clicks = [] }: Example = examples[name]

    await page.goto(`${base}/view/${name}`)
    await page.locator('[data-slot=tour-trigger]').click()
    await page.locator('[data-slot=tour-content]').waitFor()

    for (const label of clicks) {
      await page.getByRole('button', { name: label, exact: true }).click()
      await page.locator('[data-slot=tour-content][aria-busy=false]').waitFor()
      await page.locator('[data-slot=tour-previous]').waitFor()
    }

    await page.evaluate(() => {
      const { activeElement } = document

      if (activeElement instanceof HTMLElement) activeElement.blur()
    })

    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)

    const image = await page.screenshot()

    await sharp(image)
      .resize(960)
      .webp({ quality: 85 })
      .toFile(`public/previews/${name}-${colorScheme}.webp`)
  }

  await context.close()
}

await browser.close()
