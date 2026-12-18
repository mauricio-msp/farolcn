import axe from 'axe-core'
import { Dialog as RadixDialog } from 'radix-ui'
import { StrictMode, useRef, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import '@/app/globals.css'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
  Tour,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourMedia,
  TourNext,
  TourOverlay,
  TourPrevious,
  TourProgress,
  TourProvider,
  TourSkip,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'
import { useTour } from '@/hooks/use-tour'

const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAP8AAP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='

let root: Root
let container: HTMLElement

const render = (children: ReactNode) =>
  root.render(
    <StrictMode>
      <TourProvider>{children}</TourProvider>
    </StrictMode>,
  )

const card = () => document.querySelector<HTMLElement>('[data-slot=tour-content]')

const title = () => document.querySelector('[data-slot=tour-title]')?.textContent

const button = (name: string) => page.getByRole('button', { name, exact: true })

const start = () => button('Start').click()

const Card = ({ children, text }: { children: string; text?: string }) => (
  <TourContent>
    <TourTitle>{children}</TourTitle>
    {text && <TourDescription>{text}</TourDescription>}

    <TourFooter>
      <TourProgress />
      <TourSkip />
      <TourPrevious />
      <TourNext />
    </TourFooter>
  </TourContent>
)

beforeEach(() => {
  localStorage.clear()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  root.unmount()
  container.remove()
  expect(document.querySelector('[data-farolcn]')).toBeNull()
})

function Basic(props: Partial<Parameters<typeof Tour>[0]>) {
  const fieldRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <TourTrigger tour="basic">Start</TourTrigger>
      <button id="save">Save</button>
      <input ref={fieldRef} aria-label="Name" />

      <Tour id="basic" {...props}>
        <TourOverlay />

        <TourStep target="#save">
          <Card text="Keeps your work">One</Card>
        </TourStep>

        <TourStep target={fieldRef}>
          <Card>Two</Card>
        </TourStep>

        <TourStep>
          <Card>Three</Card>
        </TourStep>
      </Tour>
    </>
  )
}

describe('Tour', () => {
  it('runs from the trigger to the end and gives the focus back', async () => {
    const onEnd = vi.fn()
    const onStepChange = vi.fn()

    render(<Basic onEnd={onEnd} onStepChange={onStepChange} />)
    await start()
    await expect.poll(title).toBe('One')
    expect(document.querySelector('[data-slot=tour-progress]')?.textContent).toBe('1 of 3')
    expect(document.querySelector('[data-slot=tour-previous]')).toBeNull()

    await button('Next').click()
    await expect.poll(title).toBe('Two')
    await button('Back').click()
    await expect.poll(title).toBe('One')
    await userEvent.keyboard('{Enter}')
    await expect.poll(title).toBe('Two')
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(title).toBe('Three')
    expect(document.querySelector('[data-slot=tour-skip]')).toBeNull()

    await button('Finish').click()
    await expect.poll(card).toBeNull()
    expect(onEnd).toHaveBeenCalledExactlyOnceWith('finish', 2)
    expect(onStepChange.mock.calls.flat()).toEqual([0, 1, 0, 1, 2])
    expect(document.activeElement?.textContent).toBe('Start')

    await start()
    await expect.poll(title).toBe('One')
  })

  it('lights the target and places the card beside it', async () => {
    render(<Basic padding={10} />)
    await start()
    await expect.poll(title).toBe('One')

    const ring = document.querySelector('[data-slot=tour-ring]')!.getBoundingClientRect()
    const save = document.querySelector('#save')!.getBoundingClientRect()

    expect(ring.x).toBeCloseTo(save.x - 10)
    expect(ring.width).toBeCloseTo(save.width + 20)
    expect(card()!.getBoundingClientRect().y).toBeGreaterThan(ring.bottom)
    expect(
      document.elementFromPoint(save.x + 5, save.y + 5)?.closest('[data-farolcn]'),
    ).toBeTruthy()
  })

  it('has an arrow, dots and icon buttons', async () => {
    const Compact = ({ children }: { children: string }) => (
      <TourContent arrow>
        <TourTitle>{children}</TourTitle>
        <TourDots />
        <TourSkip />
        <TourPrevious icon />
        <TourNext icon />
      </TourContent>
    )

    render(
      <>
        <TourTrigger tour="compact">Start</TourTrigger>

        <Tour id="compact">
          <TourOverlay />

          <TourStep target="[data-slot=tour-trigger]">
            <Compact>One</Compact>
          </TourStep>

          <TourStep>
            <Compact>Two</Compact>
          </TourStep>

          <TourStep>
            <Compact>Three</Compact>
          </TourStep>
        </Tour>
      </>,
    )

    await start()
    await expect.poll(title).toBe('One')

    const arrow = () => document.querySelector<HTMLElement>('[data-slot=tour-arrow]')!

    expect(arrow().hidden).toBe(false)
    expect(arrow().dataset.side).toBe('bottom')

    await button('Go to step 3').click()
    await expect.poll(title).toBe('Three')
    expect(arrow().hidden).toBe(true)
    expect(getComputedStyle(arrow()).display).toBe('none')

    await button('Back').click()
    await expect.poll(title).toBe('Two')
    await button('Skip').click()
    await expect.poll(card).toBeNull()
  })

  it('skips with Escape, unless it cannot be skipped', async () => {
    render(<Basic />)
    await start()
    await expect.poll(title).toBe('One')
    await userEvent.keyboard('{Escape}')
    await expect.poll(card).toBeNull()

    render(<Basic skippable={false} />)
    await start()
    await expect.poll(title).toBe('One')
    expect(document.querySelector('[data-slot=tour-skip]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(title()).toBe('One')
  })

  it('starts by itself once', async () => {
    render(<Basic autoStart="once" />)
    await expect.poll(title).toBe('One')
    await button('Skip').click()
    await expect.poll(card).toBeNull()

    root.unmount()
    root = createRoot(container)
    render(<Basic autoStart="once" />)
    await button('Start').click()
    await expect.poll(title).toBe('One')
  })

  it('keeps the order of the page when a step is added or removed', async () => {
    function Changing() {
      const [steps, setSteps] = useState(['A', 'C'])

      return (
        <>
          <TourTrigger tour="changing">Start</TourTrigger>

          <Tour id="changing">
            <TourOverlay />

            {steps.map((name) => (
              <TourStep key={name} interactive>
                <TourContent>
                  <TourTitle>{name}</TourTitle>
                  <TourProgress />
                  <button onClick={() => setSteps(['A', 'B', 'C'])}>Add</button>
                  <button onClick={() => setSteps(steps.filter((item) => item !== name))}>
                    Remove
                  </button>
                  <TourNext />
                </TourContent>
              </TourStep>
            ))}
          </Tour>
        </>
      )
    }

    render(<Changing />)
    await start()
    await expect.poll(title).toBe('A')
    await button('Add').click()

    const progress = () => document.querySelector('[data-slot=tour-progress]')?.textContent

    await expect.poll(progress).toBe('1 of 3')
    await button('Next').click()
    await expect.poll(title).toBe('B')
    await button('Remove').click()
    await expect.poll(title).toBe('C')
    expect(progress()).toBe('2 of 2')
  })

  it('closes when it leaves the page', async () => {
    render(<Basic />)
    await start()
    await expect.poll(title).toBe('One')
    render(null)
    await expect.poll(() => document.querySelector('[data-farolcn]')).toBeNull()
  })

  it('has no axe violations and keeps Tab in the card', async () => {
    render(<Basic />)
    await start()
    await expect.poll(title).toBe('One')
    await Promise.all(
      card()!
        .getAnimations()
        .map(({ finished }) => finished),
    )

    const { violations } = await axe.run(card()!)

    expect(violations.map(({ id }) => id)).toEqual([])
    expect(card()!.getAttribute('aria-describedby')).toBeTruthy()

    for (let press = 0; press < 4; press += 1) {
      await userEvent.keyboard('{Tab}')
      expect(card()!.contains(document.activeElement)).toBe(true)
    }
  })
})

describe('useTour', () => {
  it('controls and reads a tour from outside', async () => {
    function Panel() {
      const { index, isOpen, start: open, goTo } = useTour('basic')

      return (
        <>
          <output>{isOpen ? `step ${index}` : 'closed'}</output>
          <button onClick={() => void open().then(() => goTo(2))}>Last</button>
        </>
      )
    }

    render(
      <>
        <Panel />
        <Basic />
      </>,
    )

    await button('Last').click()
    await expect.poll(title).toBe('Three')
    expect(document.querySelector('output')?.textContent).toBe('step 2')
    await button('Finish').click()
    await expect.poll(() => document.querySelector('output')?.textContent).toBe('closed')
  })
})

describe('TourMedia', () => {
  it('pauses a GIF', async () => {
    render(
      <Tour id="media" autoStart>
        <TourStep>
          <TourContent>
            <TourMedia src={GIF} alt="Dot" />
            <TourTitle>Media</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    )

    await button('Pause animation').click()
    await expect.element(button('Play animation')).toBeVisible()
    expect(getComputedStyle(card()!.querySelector('img')!).display).toBe('none')
    expect(getComputedStyle(card()!.querySelector('canvas')!).display).toBe('block')
  })
})

type DialogProps = { open: boolean; onOpenChange: (open: boolean) => void }

const BaseExample = ({ open, onOpenChange }: DialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogTitle>Order</DialogTitle>
      <input id="customer" aria-label="Customer" />
    </DialogContent>
  </Dialog>
)

const RadixExample = ({ open, onOpenChange }: DialogProps) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0" />

      <RadixDialog.Content
        aria-describedby={undefined}
        className="fixed top-1/2 left-1/2 -translate-1/2 bg-background p-6"
      >
        <RadixDialog.Title>Order</RadixDialog.Title>
        <input id="customer" aria-label="Customer" />
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
)

describe.each([
  ['Base UI', BaseExample],
  ['Radix', RadixExample],
])('inside of a %s dialog', (_name, Example) => {
  it('goes in, stays usable, goes back and leaves', async () => {
    const onOpenChange = vi.fn()

    function App() {
      const [isOpen, setIsOpen] = useState(false)

      return (
        <>
          <TourTrigger tour="dialog">Start</TourTrigger>

          <Example
            open={isOpen}
            onOpenChange={(next) => {
              onOpenChange(next)
              setIsOpen(next)
            }}
          />

          <Tour id="dialog">
            <TourOverlay />

            <TourStep>
              <Card>Before</Card>
            </TourStep>

            <TourStep
              target="#customer"
              before={() => setIsOpen(true)}
              after={() => setIsOpen(false)}
            >
              <Card>Inside</Card>
            </TourStep>

            <TourStep>
              <Card>After</Card>
            </TourStep>
          </Tour>
        </>
      )
    }

    render(<App />)
    await start()
    await button('Next').click()
    await expect.poll(title).toBe('Inside')
    expect(card()!.parentElement?.parentElement?.closest('[role=dialog]')).toBeTruthy()

    await userEvent.click(page.getByText('2 of 3'))
    expect(title()).toBe('Inside')
    expect(onOpenChange).not.toHaveBeenCalled()

    await button('Next').click()
    await expect.poll(title).toBe('After')
    await expect.poll(() => document.querySelector('#customer')).toBeNull()
    await button('Back').click()
    await expect.poll(title).toBe('Inside')
    await button('Skip').click()
    await expect.poll(card).toBeNull()
    await expect.poll(() => document.querySelector('#customer')).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
