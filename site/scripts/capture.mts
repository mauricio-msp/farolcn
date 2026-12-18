import { mkdirSync } from 'node:fs'

import { chromium } from '@playwright/test'
import sharp from 'sharp'

import { exampleNames, examples, type Example } from '../src/lib/examples.ts'

const base = process.env.BASE_URL ?? 'http://localhost:3000/en'

const ASSETS = '../.github/assets'

mkdirSync('public/previews', { recursive: true })
mkdirSync(ASSETS, { recursive: true })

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

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(base)
  await page.locator('[data-slot=tour-trigger]').click()
  await page.getByRole('button', { name: 'Go to step 3' }).click()
  await page.locator('[data-slot=tour-dots] [aria-current=step][aria-label$="3"]').waitFor()
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)

  await sharp(await page.screenshot())
    .resize(1600)
    .webp({ quality: 88 })
    .toFile(`${ASSETS}/home-${colorScheme}.webp`)

  await context.close()
}

await browser.close()
