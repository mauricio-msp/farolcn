import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { createTour, ptBR, type Tour, type CreateTourOptions } from '@/index'

const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAP8AAP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='

const tours: Tour[] = []

const make = (options: CreateTourOptions) => {
  const tour = createTour(options)

  tours.push(tour)

  return tour
}

const host = () => document.querySelector<HTMLElement>('[data-farolcn]')

const find = <Type extends HTMLElement>(selector: string) =>
  host()?.shadowRoot?.querySelector<Type>(selector) ?? null

const title = () => find('.title')?.textContent

const centerOf = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect()

  return [x + width / 2, y + height / 2] as const
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

beforeEach(() => {
  localStorage.clear()

  document.body.innerHTML = `
    <main>
      <button id="save" style="position:absolute;top:40px;left:40px">Save</button>
      <button data-tour="search" style="position:absolute;top:120px;left:300px">Search</button>
      <input class="field" aria-label="Name" style="position:absolute;top:220px;left:40px" />
    </main>
  `
})

afterEach(async () => {
  for (const tour of tours.splice(0)) await tour.stop()
})

describe('targets', () => {
  it('accepts an id, a data attribute, an element and a function', async () => {
    const field = document.querySelector('.field')!

    const tour = make({
      steps: [
        { target: '#save', title: 'Id' },
        { target: '[data-tour="search"]', title: 'Attribute' },
        { target: field, title: 'Element' },
        { target: () => field, title: 'Function' },
        { target: { current: field }, title: 'Ref' },
      ],
    })

    await tour.start()

    for (const expected of ['Id', 'Attribute', 'Element', 'Function', 'Ref']) {
      expect(title()).toBe(expected)
      expect(find('.ring')?.hidden).toBe(false)
      await tour.next()
    }

    expect(tour.state.isOpen).toBe(false)
  })

  it('places the ring around the target', async () => {
    const tour = make({ padding: 10, steps: [{ target: '#save', title: 'Save' }] })

    await tour.start()

    const ring = find('.ring')!.getBoundingClientRect()
    const save = document.querySelector('#save')!.getBoundingClientRect()

    expect(ring.x).toBeCloseTo(save.x - 10)
    expect(ring.width).toBeCloseTo(save.width + 20)
  })

  it('uses the visible match when a selector finds more than one', async () => {
    document.body.insertAdjacentHTML(
      'afterbegin',
      '<button data-tour="search" style="display:none">Hidden</button>',
    )

    const tour = make({ steps: [{ target: '[data-tour="search"]', title: 'Search' }] })

    await tour.start()

    const ring = find('.ring')!.getBoundingClientRect()

    expect(ring.x).toBeGreaterThan(200)
  })

  it('waits for a target that appears later', async () => {
    const tour = make({ steps: [{ target: '#late', title: 'Late' }] })

    setTimeout(() => {
      document.body.insertAdjacentHTML('beforeend', '<p id="late">Late</p>')
    }, 150)

    await tour.start()

    expect(title()).toBe('Late')
  })

  it('skips a missing target in both directions', async () => {
    const onMissing = vi.fn()

    const tour = make({
      waitFor: 0,
      steps: [
        { target: '#save', title: 'First' },
        { target: '#nothing', title: 'Missing' },
        { target: '.field', title: 'Last' },
      ],
    })

    tour.on('missing', onMissing)
    await tour.start()
    await tour.next()
    expect(title()).toBe('Last')

    await tour.previous()
    expect(title()).toBe('First')
    expect(onMissing).toHaveBeenCalledTimes(2)
  })

  it('stays on the step when nothing before it can be shown', async () => {
    const tour = make({
      waitFor: 0,
      steps: [
        { target: '#nothing', title: 'Missing' },
        { target: '#save', title: 'Second' },
      ],
    })

    await tour.start()
    await tour.previous()

    expect(title()).toBe('Second')
    expect(tour.state.index).toBe(1)
  })

  it('ends without marking the tour as seen when no target exists', async () => {
    const tour = make({ id: 'none', waitFor: 0, steps: [{ target: '#nothing', title: 'Missing' }] })

    expect(await tour.startOnce()).toBe(false)
    expect(host()).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('can center or stop when the target is missing', async () => {
    const centered = make({
      waitFor: 0,
      missing: 'center',
      steps: [{ target: '#nothing', title: 'Centered' }],
    })

    await centered.start()
    expect(title()).toBe('Centered')
    expect(find('.ring')?.hidden).toBe(true)

    const stopped = make({
      waitFor: 0,
      missing: 'stop',
      steps: [
        { target: '#nothing', title: 'Missing' },
        { target: '#save', title: 'Save' },
      ],
    })

    await stopped.start()
    expect(stopped.state.isOpen).toBe(false)
  })

  it('follows a target that moves and one that is replaced', async () => {
    const tour = make({ steps: [{ target: '#save', title: 'Save' }] })
    const save = document.querySelector<HTMLElement>('#save')!

    await tour.start()
    save.style.left = '200px'
    await expect.poll(() => find('.ring')!.getBoundingClientRect().x).toBeCloseTo(194)

    save.outerHTML = '<button id="save" style="position:absolute;top:40px;left:400px">New</button>'
    await expect.poll(() => find('.ring')!.getBoundingClientRect().x).toBeCloseTo(394)
  })

  it('scrolls the page and nested containers to the target', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div style="margin-top:2000px;height:200px;overflow:auto">
        <div style="height:1000px"></div>
        <button id="deep">Deep</button>
      </div>`,
    )

    const tour = make({ steps: [{ target: '#deep', title: 'Deep' }] })

    await tour.start()

    const deep = document.querySelector('#deep')!

    expect(deep.getBoundingClientRect().top).toBeGreaterThan(innerHeight)
    await expect.poll(() => deep.getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight)
    expect(deep.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  })

  it('slides the light and the card from one target to the next', async () => {
    const tour = make({
      steps: [
        { target: '#save', title: 'Save' },
        { target: '[data-tour="search"]', title: 'Search' },
      ],
    })

    const ringX = () => find('.ring')!.getBoundingClientRect().x
    const cardX = () => find('.card')!.getBoundingClientRect().x

    await tour.start()
    await frame()

    const from = { ring: ringX(), card: cardX() }

    await tour.next()

    const seen: number[] = []

    expect(cardX()).toBeCloseTo(from.card, 0)

    while (ringX() < 293.9) {
      seen.push(ringX())
      await frame()
    }

    expect(seen.length).toBeGreaterThan(5)
    expect(seen).toEqual([...seen].sort((first, second) => first - second))
    expect(seen[0]).toBeCloseTo(from.ring, -1)
    expect(cardX()).toBeGreaterThan(from.card)
  })

  it('ends the tour and reports an invalid selector', async () => {
    const tour = make({ steps: [{ target: '##', title: 'Broken' }] })

    await expect(tour.start()).rejects.toThrow()
    expect(tour.state.isOpen).toBe(false)
    expect(host()).toBeNull()
  })
})

describe('controls', () => {
  const steps = [
    { target: '#save', title: 'One' },
    { target: '.field', title: 'Two' },
    { title: 'Three' },
  ]

  it('moves with the buttons and finishes', async () => {
    const onEnd = vi.fn()
    const tour = make({ steps })

    tour.on('end', onEnd)
    await tour.start()

    await page.getByRole('button', { name: 'Next' }).click()
    await expect.poll(title).toBe('Two')

    await page.getByRole('button', { name: 'Back' }).click()
    await expect.poll(title).toBe('One')

    await tour.goTo(2)
    expect(find('.skip')).toBeNull()

    await page.getByRole('button', { name: 'Finish' }).click()
    await expect.poll(() => onEnd.mock.calls[0]?.[0]).toMatchObject({ reason: 'finish', index: 2 })
    expect(host()).toBeNull()
  })

  it('skips with the button and starts again at any moment', async () => {
    const onEnd = vi.fn()
    const tour = make({ steps })

    tour.on('end', onEnd)
    await tour.start()
    await page.getByRole('button', { name: 'Skip' }).click()
    await expect.poll(() => onEnd.mock.calls[0]?.[0]).toMatchObject({ reason: 'skip' })

    await tour.start(1)
    expect(title()).toBe('Two')
  })

  it('moves with the arrow keys and skips with Escape', async () => {
    const tour = make({ steps })

    await tour.start()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(title).toBe('Two')
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(title).toBe('One')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => tour.state.isOpen).toBe(false)
  })

  it('inverts the arrow keys in right to left pages', async () => {
    document.documentElement.dir = 'rtl'

    const tour = make({ steps })

    await tour.start()
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(title).toBe('Two')
    document.documentElement.dir = ''
  })

  it('cannot be skipped when skippable is false', async () => {
    const tour = make({ skippable: false, steps })

    await tour.start()
    await userEvent.keyboard('{Escape}')

    expect(find('.skip')).toBeNull()
    expect(tour.state.isOpen).toBe(true)
  })

  it('keeps only one tour open', async () => {
    const first = make({ steps })
    const second = make({ steps: [{ title: 'Second tour' }] })

    await first.start()
    await Promise.all([second.start(), first.start(), second.start()])

    expect(document.querySelectorAll('[data-farolcn]')).toHaveLength(1)
    expect(first.state.isOpen).toBe(false)
    expect(title()).toBe('Second tour')
  })

  it('remembers a finished tour until reset', async () => {
    const tour = make({ id: 'welcome', steps: [{ title: 'Welcome' }] })

    expect(await tour.startOnce()).toBe(true)
    await tour.finish()
    expect(await tour.startOnce()).toBe(false)

    await tour.start()
    expect(tour.state.isOpen).toBe(true)
    await tour.stop()

    tour.reset()
    expect(await tour.startOnce()).toBe(true)
  })

  it('removes a listener', async () => {
    const onStep = vi.fn()
    const tour = make({ steps })
    const remove = tour.on('step', onStep)

    await tour.start()
    remove()
    await tour.next()

    expect(onStep).toHaveBeenCalledTimes(1)
  })
})

describe('look', () => {
  const steps = [
    { target: '#save', title: 'One' },
    { target: '.field', title: 'Two' },
    { title: 'Three' },
  ]

  it('points an arrow at the target and hides it without one', async () => {
    const tour = make({ arrow: true, steps })

    await tour.start()

    const arrow = find('.arrow')!
    const save = document.querySelector('#save')!

    expect(arrow.dataset.side).toBe('bottom')
    expect(centerOf(arrow)[0]).toBeCloseTo(centerOf(save)[0], 0)
    expect(centerOf(arrow)[1]).toBeCloseTo(find('.card')!.getBoundingClientRect().top, 0)

    await tour.goTo(2)
    expect(arrow.hidden).toBe(true)
  })

  it('opens any step with the dots and moves with icons', async () => {
    const tour = make({ progress: 'dots', buttons: 'icons', steps })

    await tour.start()
    expect(find('.dots')?.children).toHaveLength(3)
    expect(find('.primary')?.textContent).toBe('')

    await page.getByRole('button', { name: 'Go to step 3' }).click()
    await expect.poll(title).toBe('Three')
    expect(find('.dot[aria-current]')?.getAttribute('aria-label')).toBe('Go to step 3')

    await page.getByRole('button', { name: 'Back' }).click()
    await expect.poll(title).toBe('Two')
    await page.getByRole('button', { name: 'Skip' }).click()
    expect(tour.state.isOpen).toBe(false)
  })
})

describe('hooks', () => {
  it('opens and closes a native modal dialog around a step', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<dialog><label>Email <input id="email" /></label></dialog>',
    )

    const dialog = document.querySelector('dialog')!

    const tour = make({
      steps: [
        { target: '#save', title: 'Outside' },
        {
          target: '#email',
          title: 'Inside',
          before: () => dialog.showModal(),
          after: () => dialog.close(),
        },
        { target: '.field', title: 'After' },
      ],
    })

    await tour.start()
    await tour.next()
    expect(dialog.contains(host())).toBe(true)

    await page.getByRole('button', { name: 'Next' }).click()
    await expect.poll(title).toBe('After')
    expect(dialog.open).toBe(false)
    expect(host()?.parentElement).toBe(document.body)
  })

  it('runs after when the tour ends and aborts a pending step', async () => {
    const after = vi.fn()
    const signals: AbortSignal[] = []

    const tour = make({
      steps: [
        { title: 'One', after },
        {
          target: '#nothing',
          title: 'Two',
          before: ({ signal }) => void signals.push(signal),
          after,
        },
      ],
    })

    await tour.start()

    const move = tour.next()

    await frame()
    expect(find('.card')?.getAttribute('aria-busy')).toBe('true')
    await tour.skip()
    await move

    expect(signals[0]?.aborted).toBe(true)
    expect(after).toHaveBeenCalledTimes(2)
    expect(host()).toBeNull()
  })

  it('ends the tour when a hook fails', async () => {
    const tour = make({
      steps: [
        {
          title: 'One',
          before: () => {
            throw new Error('No connection')
          },
        },
      ],
    })

    await expect(tour.start()).rejects.toThrow('No connection')
    expect(tour.state.isOpen).toBe(false)
  })
})

describe('content', () => {
  it('shows text as text, examples and translated labels', async () => {
    const tour = make({
      labels: ptBR,
      steps: [
        {
          title: '<b>Title</b>',
          description: 'Description',
          examples: ['Plain', { label: 'Filter', text: 'status:open', code: true }],
        },
      ],
    })

    await tour.start()

    expect(title()).toBe('<b>Title</b>')
    expect(find('.examples')?.children).toHaveLength(2)
    expect(find('code')?.textContent).toBe('status:open')
    expect(find('.primary')?.textContent).toBe('Finalizar')
    expect(find('.progress')?.textContent).toBe('1 de 1')
  })

  it('shows an image, and a GIF that can be paused', async () => {
    const tour = make({
      steps: [
        { title: 'Image', media: { src: GIF, alt: 'Dot', type: 'image' } },
        { title: 'GIF', media: { src: GIF, alt: 'Moving dot' } },
      ],
    })

    await tour.start()
    expect(find<HTMLImageElement>('img')?.alt).toBe('Dot')
    expect(find('.toggle')).toBeNull()

    await tour.next()
    await page.getByRole('button', { name: 'Pause animation' }).click()
    expect(find('.media')?.hasAttribute('data-paused')).toBe(true)
    expect(getComputedStyle(find('img')!).display).toBe('none')
    await page.getByRole('button', { name: 'Play animation' }).click()
    expect(getComputedStyle(find('img')!).display).toBe('block')
  })

  it('removes media that cannot load', async () => {
    const tour = make({
      steps: [{ title: 'Broken', media: { src: 'data:image/png;base64,AA', alt: 'Broken' } }],
    })

    await tour.start()
    await expect.poll(() => find('.media')).toBeNull()
  })

  it('renders custom content in the page and cleans it', async () => {
    const clean = vi.fn()

    const tour = make({
      steps: [
        {
          title: 'Custom',
          content: (container) => {
            container.innerHTML = '<a class="mine" href="#docs">Read more</a>'

            return clean
          },
        },
        { title: 'Next' },
      ],
    })

    await tour.start()
    expect(document.querySelector('.mine')).not.toBeNull()
    await tour.next()
    expect(clean).toHaveBeenCalledOnce()
    expect(document.querySelector('.mine')).toBeNull()
  })
})

describe('focus and page access', () => {
  it('keeps Tab inside of the card and gives the focus back', async () => {
    const save = document.querySelector<HTMLElement>('#save')!

    const tour = make({
      steps: [
        { target: '.field', title: 'One' },
        { target: '.field', title: 'Two' },
      ],
    })

    save.focus()
    await tour.start()
    expect(host()?.shadowRoot?.activeElement).toBe(find('.primary'))

    for (let press = 0; press < 5; press += 1) {
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(host())
    }

    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(document.activeElement).toBe(host())

    await tour.skip()
    expect(document.activeElement).toBe(save)
  })

  it('blocks the page, and opens only the target when interactive', async () => {
    const save = document.querySelector('#save')!
    const search = document.querySelector('[data-tour="search"]')!

    const tour = make({
      steps: [
        { target: '#save', title: 'Blocked' },
        { target: '#save', title: 'Open', interactive: true },
      ],
    })

    await tour.start()
    await frame()
    expect(document.elementFromPoint(...centerOf(save))).toBe(host())

    await tour.next()
    await expect.poll(() => document.elementFromPoint(...centerOf(save))).toBe(save)
    expect(document.elementFromPoint(...centerOf(search))).toBe(host())
  })

  it('keeps its own look in a page with hostile styles', async () => {
    const style = document.createElement('style')

    style.textContent =
      'div, button, h2 { display: none !important; color: red !important; opacity: 0 !important }'
    document.head.append(style)

    const tour = make({ steps: [{ title: 'Safe' }] })

    await tour.start()
    expect(getComputedStyle(find('.card')!).display).toBe('flex')
    expect(getComputedStyle(host()!).display).toBe('block')
    style.remove()
  })

  it('follows the theme of the page', async () => {
    const tour = make({ steps: [{ title: 'One' }, { title: 'Two' }] })

    await tour.start()
    expect(host()?.dataset.theme).toBe('light')

    document.documentElement.classList.add('dark')
    await expect.poll(() => host()?.dataset.theme).toBe('dark')
    await tour.next()
    expect(host()?.dataset.theme).toBe('dark')
    document.documentElement.classList.remove('dark')
  })

  it.each(['light', 'dark'] as const)('has no axe violations in %s', async (theme) => {
    const tour = make({
      theme,
      arrow: true,
      progress: 'dots',
      buttons: 'icons',
      steps: [
        { title: 'Intro' },
        {
          target: '#save',
          title: 'Save',
          description: 'Keeps your work.',
          examples: ['Ctrl + S'],
          media: { src: GIF, alt: 'Saving' },
        },
        { title: 'End' },
      ],
    })

    await tour.start(1)
    await new Promise((resolve) => setTimeout(resolve, 400))

    const { violations } = await axe.run(host()!)

    expect(violations.map(({ id }) => id)).toEqual([])
  })
})
