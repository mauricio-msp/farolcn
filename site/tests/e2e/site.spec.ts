import { readdirSync } from 'node:fs'

import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

const docs = readdirSync('src/content/docs', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => {
    const path = file.replaceAll('\\', '/')
    const prefix = path.endsWith('.en.mdx') ? '/en/docs/' : '/docs/'

    return `${prefix}${path}`.replace(/(\.en)?\.mdx$/, '').replace(/\/index$/, '')
  })

const pages = ['/', '/en', '/examples', '/en/examples', ...docs]

const examples = [
  { name: 'basic', titles: ['Create a project', 'Find it later', 'All in one list'] },
  { name: 'welcome', titles: ['Welcome', 'Follow the week'] },
  { name: 'snippets', titles: ['Filter like a pro'], finish: 'Got it' },
  { name: 'compact', titles: ['Edit', 'Send', 'Archive'] },
  { name: 'dialog', titles: ['Work together', 'Type an email'] },
  { name: 'from-data', titles: ['Draw', 'Write', 'Share'] },
  { name: 'styled', titles: ['One click to publish'], finish: 'Nice' },
  { name: 'interactive', titles: ['Your turn', 'Your tasks live here'], next: 'Do it later' },
  { name: 'waiting', titles: ['The report takes a moment', 'Here it is'] },
]

const tour = (page: Page) => page.locator('[data-slot=tour-content]')

async function clickWhenReady(button: Locator) {
  await expect
    .poll(() =>
      button.evaluate((node) => Object.keys(node).some((key) => key.startsWith('__reactProps'))),
    )
    .toBe(true)

  await button.click()
}

const openTour = (page: Page) => clickWhenReady(page.locator('[data-slot=tour-trigger]'))

const violationsOf = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze()

  return violations.map(({ id, nodes }) => [id, nodes.slice(0, 3).map(({ html }) => html)])
}

for (const path of pages) {
  test(`${path} is accessible in both themes and fits a 320px screen`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect.poll(() => violationsOf(page), { timeout: 20_000 }).toEqual([])
    }

    await page.setViewportSize({ width: 320, height: 640 })

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )

    expect(overflow).toBe(0)
  })
}

for (const { name, titles, next = 'Next', finish = 'Finish' } of examples) {
  test(`the ${name} example runs from start to finish`, async ({ page }) => {
    await page.goto(`/en/view/${name}`)

    for (const round of [1, 2]) {
      await openTour(page)

      for (const [index, title] of titles.entries()) {
        await expect(tour(page).getByRole('heading', { name: title })).toBeVisible()

        if (round === 1) {
          await page.waitForTimeout(400)
          expect(await violationsOf(page)).toEqual([])
        }

        const isLast = index === titles.length - 1

        await tour(page)
          .getByRole('button', { name: isLast ? finish : next, exact: true })
          .click()
      }

      await expect(tour(page)).toHaveCount(0)
    }
  })
}

test('an interactive step moves on when the real button is used', async ({ page }) => {
  await page.goto('/en/view/interactive')
  await openTour(page)
  await expect(tour(page).getByRole('heading', { name: 'Your turn' })).toBeVisible()
  await page.getByRole('button', { name: 'Add task' }).click()
  await expect(page.locator('#tasks')).toContainText('Task 2')
  await expect(tour(page).getByRole('heading', { name: 'Your tasks live here' })).toBeVisible()
})

test('a GIF starts paused for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/view/welcome')
  await openTour(page)
  await expect(tour(page).locator('canvas')).toBeVisible()
  await tour(page).getByRole('button', { name: 'Play animation' }).click()
  await expect(tour(page).locator('img')).toBeVisible()
})

test('the cards of the examples fit a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })

  for (const { name } of examples) {
    await page.goto(`/en/view/${name}`)
    await openTour(page)
    await expect(tour(page)).toBeVisible()
    await page.waitForTimeout(500)

    const box = (await tour(page).boundingBox())!

    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
    expect(box.y + box.height).toBeLessThanOrEqual(568)
  }
})

test('the home page shows the install command and the previews', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/npx shadcn@latest add http.+\/r\/tour\.json/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'GitHub' }).first()).toBeVisible()
  await expect(page.getByText('MIT © 2026 farolcn')).toBeVisible()

  const previews = page.locator('main li img[data-theme-image=light]')

  await expect(previews).toHaveCount(6)

  for (const preview of await previews.all()) {
    await preview.scrollIntoViewIfNeeded()
    await expect
      .poll(() => preview.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0)
  }

  await page.getByRole('link', { name: 'Começar' }).click()
  await expect(page).toHaveURL(/localhost:\d+\/docs\/basics\/installation/)
})

test('the logo follows the theme, and the system when nothing was chosen', async ({ page }) => {
  const ink = () =>
    page
      .locator('header .farol')
      .first()
      .evaluate((node) => getComputedStyle(node).getPropertyValue('--ink').trim().toLowerCase())

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/en')
  await expect.poll(ink).toBe('#f4f4f2')
  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  await expect.poll(ink).toBe('#141014')
  await clickWhenReady(page.getByRole('button', { name: 'Switch between light and dark' }))
  await expect.poll(ink).toBe('#f4f4f2')
})

for (const width of [320, 1280]) {
  test(`the tour of the home page covers the whole page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/')
    await openTour(page)

    const steps = [
      { title: 'Este é o farolcn' },
      { title: 'Encontre o caminho', target: 'header' },
      { title: 'Instale', target: '[data-tour=install]' },
      { title: 'Veja funcionando', target: '[data-tour=examples]' },
      { title: 'Vá além', target: 'footer' },
    ]

    for (const { title, target } of steps) {
      await expect(tour(page).getByRole('heading', { name: title, exact: true })).toBeVisible()
      await expect(tour(page)).toHaveAttribute('aria-busy', 'false')

      if (target) await expect(page.locator(target)).toBeInViewport()

      await expect(tour(page)).toBeInViewport({ ratio: 1 })
      await expect.poll(() => violationsOf(page), { timeout: 20_000 }).toEqual([])
      await page.keyboard.press('Enter')
    }

    await expect(tour(page)).toHaveCount(0)
    await expect(page.locator('[data-slot=tour-trigger]')).toBeFocused()
    await expect(page.locator('[data-slot=tour-trigger]')).toBeInViewport()
  })
}

test('the plain HTML page runs the vanilla version', async ({ page }) => {
  await page.goto('/vanilla/index.html')
  await page.getByRole('button', { name: 'Help' }).click()
  await expect(page.getByRole('heading', { name: 'Write something' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Find it later' })).toBeVisible()
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the registry and the skill are served', async ({ request }) => {
  const item = await (await request.get('/r/tour.json')).json()

  expect(item.files.map(({ path }: { path: string }) => path)).toEqual([
    'ui/tour.tsx',
    'hooks/use-tour.ts',
    'lib/tour.ts',
  ])

  expect(await (await request.get('/skill/SKILL.md')).text()).not.toContain('__SITE_URL__')
})

test('a preview follows the theme of the page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/en/docs/components/tour')

  const preview = page.frameLocator('[data-example=basic] iframe')

  await expect(preview.locator('[data-slot=tour-trigger]')).toBeVisible()
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  await expect(preview.locator('html')).toHaveClass(/dark/)
})

test('searches and opens a page with the keyboard', async ({ page }) => {
  await page.goto('/docs')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')

  const dialog = page.getByRole('dialog', { name: 'Buscar na documentação' })

  await dialog.getByRole('combobox').fill('TourMedia')
  await expect(dialog.getByRole('option').first()).toContainText('TourMedia')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/localhost:\d+\/docs\/components\/media/)
})

test('every internal link has a page and an anchor', async ({ page, request }) => {
  test.slow()

  const links = new Set<string>()

  for (const path of pages) {
    await page.goto(path)

    const found = await page
      .locator('a[href^="/"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')!))

    found.forEach((href) => links.add(href))
  }

  const broken: string[] = []

  for (const href of links) {
    const [path, anchor] = href.split('#')
    const response = await request.get(path!)
    const html = await response.text()

    if (!response.ok() || (anchor && !html.includes(`id="${anchor}"`))) broken.push(href)
  }

  expect(broken).toEqual([])
})

test('a missing page says so in the language of the address, in the middle of the screen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const { path, title, home } of [
    {
      path: '/nada',
      title: 'A luz não chegou a esta página',
      home: 'Voltar ao início',
    },
    { path: '/docs/nada', title: 'A luz não chegou a esta página', home: 'Voltar ao início' },
    {
      path: '/view/nada',
      title: 'A luz não chegou a esta página',
      home: 'Voltar ao início',
    },
    {
      path: '/en/nothing/here',
      title: 'The light did not reach this page',
      home: 'Back to the home page',
    },
  ]) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 })

      const response = await page.goto(path)
      expect(response!.status()).toBe(404)

      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      await expect(page).toHaveTitle(/^(Página não encontrada|Page not found)/)
      await expect(page.locator('meta[name=robots][content=noindex]').first()).toBeAttached()

      const { left, right, overflow } = await page.evaluate(() => {
        const box = document.querySelector('main h1')!.getBoundingClientRect()
        const { clientWidth, scrollWidth } = document.documentElement

        return {
          left: box.left,
          right: clientWidth - box.right,
          overflow: scrollWidth - clientWidth,
        }
      })

      expect(Math.abs(left - right)).toBeLessThanOrEqual(1)
      expect(overflow).toBe(0)

      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => [id, nodes[0]!.html])).toEqual([])
    }

    await page.getByRole('link', { name: home }).click()
    await expect(page).toHaveURL(path.startsWith('/en') ? '/en' : '/')
  }
})

test('a missing page arrives ready from the server', async ({ request }) => {
  for (const path of ['/nada', '/docs/nada', '/view/nada']) {
    const response = await request.get(path)

    expect(response.status(), path).toBe(404)
    expect(await response.text(), path).toContain('A luz não chegou a esta página')
  }
})
