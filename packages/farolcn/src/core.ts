export type TourTarget =
  | string
  | Element
  | { readonly current: Element | null }
  | (() => Element | null | undefined)

export type TourPlacement = 'auto' | 'top' | 'right' | 'bottom' | 'left'

export type TourDirection = 1 | -1

export type TourMissing = 'skip' | 'center' | 'stop'

export type TourEndReason = 'finish' | 'skip' | 'stop'

export type TourStepContext = {
  index: number
  direction: TourDirection
  signal: AbortSignal
}

export type TourStepOptions = {
  target?: TourTarget
  placement?: TourPlacement
  interactive?: boolean
  padding?: number
  radius?: number
  waitFor?: number
  missing?: TourMissing
  before?: (context: TourStepContext) => void | Promise<void>
  after?: () => void | Promise<void>
}

export type TourOptions = Pick<
  TourStepOptions,
  'placement' | 'padding' | 'radius' | 'waitFor' | 'missing'
> & {
  id?: string
  skippable?: boolean
}

export type TourState<Step = TourStepOptions> = {
  isOpen: boolean
  isMoving: boolean
  index: number
  total: number
  visit: number
  step: Step | null
  element: Element | null
}

export type TourEvents<Step = TourStepOptions> = {
  start: { total: number }
  step: { step: Step; index: number; total: number }
  missing: { step: Step; index: number }
  end: { reason: TourEndReason; index: number; step: Step | null }
}

export type TourController<Step = TourStepOptions> = {
  getState: () => TourState<Step>
  subscribe: (listener: () => void) => () => void
  on: <Name extends keyof TourEvents>(
    name: Name,
    listener: (event: TourEvents<Step>[Name]) => void,
  ) => () => void
  start: (index?: number) => Promise<void>
  startOnce: () => Promise<boolean>
  next: () => Promise<void>
  previous: () => Promise<void>
  goTo: (index: number) => Promise<void>
  skip: () => Promise<void>
  finish: () => Promise<void>
  stop: () => Promise<void>
  reset: () => void
  sync: () => void
}

export type TourSource<Step> = {
  steps: () => Step[]
  options: () => TourOptions
}

export type TourParts = {
  overlay: HTMLElement | null
  blocker: HTMLElement | null
  ring: HTMLElement | null
  card: HTMLElement | null
}

export type TourStage = {
  host: HTMLElement
  parts: TourParts
  setPart: (name: keyof TourParts, node: HTMLElement | null) => void
  show: () => void
  destroy: () => void
}

type Box = { x: number; y: number; width: number; height: number }

type Size = { width: number; height: number }

type Side = Exclude<TourPlacement, 'auto'>

const DEFAULT_WAIT = 3000
const DEFAULT_PADDING = 6
const DEFAULT_RADIUS = 8
const POLL_INTERVAL = 50
const MOVE_TIME = 400
const GAP = 12
const MARGIN = 12

const CLOSED = {
  isOpen: false,
  isMoving: false,
  index: -1,
  total: 0,
  visit: 0,
  step: null,
  element: null,
} as const

const SIDES: Record<TourPlacement, Side[]> = {
  auto: ['bottom', 'top', 'right', 'left'],
  bottom: ['bottom', 'top', 'right', 'left'],
  top: ['top', 'bottom', 'right', 'left'],
  right: ['right', 'left', 'bottom', 'top'],
  left: ['left', 'right', 'bottom', 'top'],
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'

const USES_ARROWS =
  'input, textarea, select, video, [contenteditable], [role="tab"], [role="slider"], [role="radio"], [role^="menuitem"], [role="option"], [role="combobox"]'

const DIALOG = 'dialog[open], [role="dialog"], [role="alertdialog"]'

const HOST_STYLE = {
  position: 'fixed',
  inset: '0',
  zIndex: '2147483647',
  display: 'block',
  width: '100%',
  height: '100%',
  maxWidth: 'none',
  maxHeight: 'none',
  margin: '0',
  padding: '0',
  overflow: 'visible',
  color: 'inherit',
  background: 'none',
  border: '0',
  pointerEvents: 'none',
}

let active: { stop: () => Promise<void> } | null = null

const seenKey = (id: string) => `farolcn:${id}`

function withStorage<Value>(action: (storage: Storage) => Value, fallback: Value) {
  try {
    return action(localStorage)
  } catch {
    return fallback
  }
}

function isVisible(element: Element) {
  if (!element.isConnected) return false

  const { width, height } = element.getBoundingClientRect()

  if (width === 0 || height === 0) return false

  return element.checkVisibility?.({ visibilityProperty: true }) ?? true
}

function readTarget(target: Exclude<TourTarget, string>) {
  if (typeof target === 'function') return target()

  return 'current' in target ? target.current : target
}

function resolveTarget(target: TourTarget): Element | null {
  if (typeof target === 'string') {
    return [...document.querySelectorAll(target)].find(isVisible) ?? null
  }

  const element = readTarget(target)

  return element && isVisible(element) ? element : null
}

function waitForTarget(target: TourTarget, timeout: number, signal: AbortSignal) {
  const found = resolveTarget(target)

  if (found || timeout <= 0 || signal.aborted) return Promise.resolve(found)

  return new Promise<Element | null>((resolve, reject) => {
    const deadline = performance.now() + timeout

    const settle = (action: () => void) => {
      clearInterval(timer)
      signal.removeEventListener('abort', cancel)
      action()
    }

    const cancel = () => settle(() => resolve(null))

    const timer = setInterval(() => {
      try {
        const element = resolveTarget(target)

        if (element || performance.now() >= deadline) settle(() => resolve(element))
      } catch (error) {
        settle(() => reject(error))
      }
    }, POLL_INTERVAL)

    signal.addEventListener('abort', cancel)
  })
}

export function createTourController<Step extends TourStepOptions>(
  source: TourSource<Step>,
): TourController<Step> {
  const subscribers = new Set<() => void>()

  const listeners: { [Name in keyof TourEvents]: Set<(event: TourEvents<Step>[Name]) => void> } = {
    start: new Set(),
    step: new Set(),
    missing: new Set(),
    end: new Set(),
  }

  let state: TourState<Step> = CLOSED
  let entered: Step | null = null
  let move: AbortController | null = null
  let pending: Promise<void> | null = null
  let previousFocus: Element | null = null

  const update = (changes: Partial<TourState<Step>>) => {
    state = { ...state, ...changes }
    subscribers.forEach((listener) => listener())
  }

  const emit = <Name extends keyof TourEvents>(name: Name, event: TourEvents<Step>[Name]) => {
    for (const listener of listeners[name]) listener(event)
  }

  const leave = async () => {
    const step = entered

    entered = null
    await step?.after?.()
  }

  const end = async (reason: TourEndReason) => {
    if (!state.isOpen) return

    const last = { reason, index: state.index, step: state.step }
    const focusTarget = previousFocus
    const { id } = source.options()

    pending = null
    previousFocus = null
    move?.abort()

    if (active === controller) active = null

    update(CLOSED)

    if (id && reason !== 'stop') withStorage((storage) => storage.setItem(seenKey(id), '1'), null)

    try {
      await leave()
    } finally {
      if (!active && focusTarget instanceof HTMLElement && focusTarget.isConnected) {
        focusTarget.focus({ preventScroll: true })
      }

      emit('end', last)
    }
  }

  const enter = async (
    step: Step,
    index: number,
    direction: TourDirection,
    signal: AbortSignal,
  ) => {
    entered = step
    await step.before?.({ index, direction, signal })

    if (signal.aborted || step.target === undefined) return null

    const timeout = step.waitFor ?? source.options().waitFor ?? DEFAULT_WAIT

    return waitForTarget(step.target, timeout, signal)
  }

  const run = async (
    from: number,
    direction: TourDirection,
    signal: AbortSignal,
  ): Promise<void> => {
    update({ isMoving: true })
    await leave()

    for (let index = from; ; index += direction) {
      const step = source.steps()[index]

      if (signal.aborted) return

      if (!step) break

      const element = await enter(step, index, direction, signal)

      if (signal.aborted) return

      const missing = step.missing ?? source.options().missing ?? 'skip'

      if (element || step.target === undefined || missing === 'center') {
        const total = source.steps().length

        update({ isMoving: false, index, total, visit: state.visit + 1, step, element })
        emit('step', { step, index, total })

        return
      }

      emit('missing', { step, index })

      if (missing === 'stop') return end('stop')

      await leave()
    }

    if (direction === -1 && state.index !== -1) return run(state.index, 1, signal)

    return end(state.index === -1 ? 'stop' : 'finish')
  }

  const go = (index: number, direction: TourDirection) => {
    const aborter = new AbortController()

    move?.abort()
    move = aborter

    const task = run(index, direction, aborter.signal)
      .catch(async (error: unknown) => {
        if (aborter.signal.aborted) return

        await end('stop')

        throw error
      })
      .finally(() => {
        if (pending === task) pending = null
      })

    pending = task

    return task
  }

  const start = async (index = 0) => {
    if (typeof document === 'undefined') return

    for (let open = active; open; open = active) await open.stop()

    const total = source.steps().length

    if (!source.steps()[index]) return

    active = controller
    previousFocus = document.activeElement
    update({ ...CLOSED, isOpen: true, total })
    emit('start', { total })

    return go(index, 1)
  }

  const requireId = () => {
    const { id } = source.options()

    if (id) return id

    throw new Error('farolcn: the tour needs an "id" to use startOnce() or reset().')
  }

  const controller: TourController<Step> = {
    getState: () => state,
    subscribe: (listener) => {
      subscribers.add(listener)

      return () => void subscribers.delete(listener)
    },
    on: (name, listener) => {
      listeners[name].add(listener)

      return () => void listeners[name].delete(listener)
    },
    start,
    startOnce: async () => {
      const id = requireId()

      if (typeof document === 'undefined' || state.isOpen) return false

      if (withStorage((storage) => storage.getItem(seenKey(id)) !== null, false)) return false

      await start()

      return state.isOpen
    },
    next: async () => {
      if (!state.isOpen) return

      if (pending) return pending

      const isLast = state.index >= source.steps().length - 1

      return isLast ? end('finish') : go(state.index + 1, 1)
    },
    previous: async () => {
      if (!state.isOpen) return

      if (pending) return pending

      if (state.index > 0) return go(state.index - 1, -1)
    },
    goTo: async (index) => {
      if (!state.isOpen || !source.steps()[index]) return

      return go(index, index < state.index ? -1 : 1)
    },
    skip: () => end('skip'),
    finish: () => end('finish'),
    stop: () => end('stop'),
    reset: () => {
      const id = requireId()

      withStorage((storage) => storage.removeItem(seenKey(id)), undefined)
    },
    sync: () => {
      if (!state.isOpen || pending || !state.step) return

      const steps = source.steps()
      const index = steps.indexOf(state.step)

      if (index === -1) {
        void go(Math.min(state.index, Math.max(steps.length - 1, 0)), 1)

        return
      }

      if (index !== state.index || steps.length !== state.total) {
        update({ index, total: steps.length })
      }
    },
  }

  return controller
}

const clamp = (value: number, size: number, limit: number) =>
  Math.max(MARGIN, Math.min(value, limit - size - MARGIN))

export function placeCard(hole: Box | null, card: Size, viewport: Size, placement: TourPlacement) {
  if (!hole) {
    return {
      side: 'center' as const,
      x: clamp((viewport.width - card.width) / 2, card.width, viewport.width),
      y: clamp((viewport.height - card.height) / 2, card.height, viewport.height),
    }
  }

  const room: Record<Side, number> = {
    top: hole.y - card.height,
    bottom: viewport.height - hole.y - hole.height - card.height,
    left: hole.x - card.width,
    right: viewport.width - hole.x - hole.width - card.width,
  }

  const order = SIDES[placement]

  const side =
    order.find((candidate) => room[candidate] >= GAP + MARGIN) ??
    order.reduce((best, candidate) => (room[candidate] > room[best] ? candidate : best))

  const centerX = hole.x + (hole.width - card.width) / 2
  const centerY = hole.y + (hole.height - card.height) / 2

  const spots: Record<Side, { x: number; y: number }> = {
    top: { x: centerX, y: hole.y - card.height - GAP },
    bottom: { x: centerX, y: hole.y + hole.height + GAP },
    left: { x: hole.x - card.width - GAP, y: centerY },
    right: { x: hole.x + hole.width + GAP, y: centerY },
  }

  return {
    side,
    x: clamp(spots[side].x, card.width, viewport.width),
    y: clamp(spots[side].y, card.height, viewport.height),
  }
}

function holePath({ x, y, width, height }: Box, radius: number) {
  const corner = Math.min(radius, width / 2, height / 2)
  const arc = `A${corner} ${corner} 0 0 1`
  const right = x + width
  const bottom = y + height

  return [
    `M0 0H${innerWidth}V${innerHeight}H0Z`,
    `M${x + corner} ${y}H${right - corner}${arc} ${right} ${y + corner}`,
    `V${bottom - corner}${arc} ${right - corner} ${bottom}`,
    `H${x + corner}${arc} ${x} ${bottom - corner}`,
    `V${y + corner}${arc} ${x + corner} ${y}Z`,
  ].join('')
}

function isFullyInView(element: Element) {
  const rect = element.getBoundingClientRect()

  if (rect.top < 0 || rect.left < 0) return false

  if (rect.bottom > innerHeight || rect.right > innerWidth) return false

  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body || parent === document.documentElement) break

    if (getComputedStyle(parent).overflow === 'visible') continue

    const box = parent.getBoundingClientRect()
    const isCutBlock = rect.top < box.top - 1 || rect.bottom > box.bottom + 1
    const isCutInline = rect.left < box.left - 1 || rect.right > box.right + 1

    if (isCutBlock || isCutInline) return false
  }

  return true
}

function bringIntoView(element: Element) {
  if (isFullyInView(element)) return

  const isTall = element.getBoundingClientRect().height > innerHeight

  element.scrollIntoView({
    block: isTall ? 'start' : 'center',
    inline: 'nearest',
    behavior: 'instant',
  })
}

function findParent(element: Element | null) {
  const modals = document.querySelectorAll('dialog:modal')

  return element?.closest(DIALOG) ?? modals[modals.length - 1] ?? document.body
}

function createHost() {
  const host = document.createElement('div')

  host.popover = 'manual'
  host.dataset.farolcn = ''
  Object.assign(host.style, HOST_STYLE)

  return host
}

function focusablesOf(card: HTMLElement) {
  return [...card.querySelectorAll<HTMLElement>(`${FOCUSABLE}, slot`)]
    .flatMap((element) =>
      element instanceof HTMLSlotElement
        ? element
            .assignedElements()
            .flatMap((content) => [...content.querySelectorAll<HTMLElement>(FOCUSABLE)])
        : [element],
    )
    .filter(isVisible)
}

export function createTourStage<Step extends TourStepOptions>(
  controller: TourController<Step>,
  options: () => TourOptions,
  onFrame?: () => void,
): TourStage {
  const host = createHost()
  const parts: TourParts = { overlay: null, blocker: null, ring: null, card: null }

  let element: Element | null = null
  let frame = 0
  let moveTimer = 0
  let lastLayout = ''

  const mount = () => {
    const parent = findParent(element)

    if (host.parentElement !== parent) parent.append(host)

    if (host.showPopover && !host.matches(':popover-open')) host.showPopover()
  }

  const keepReachable = () => {
    for (const name of ['aria-hidden', 'inert']) {
      if (host.hasAttribute(name)) host.removeAttribute(name)
    }
  }

  const measure = (step: Step): Box | null => {
    if (!element) return null

    const rect = element.getBoundingClientRect()
    const padding = step.padding ?? options().padding ?? DEFAULT_PADDING

    return {
      x: rect.x - padding,
      y: rect.y - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    }
  }

  const refreshTarget = ({ target }: Step) => {
    if (controller.getState().isMoving) return

    if (target !== undefined && !(element && isVisible(element))) element = resolveTarget(target)

    if (!isVisible(host)) mount()
  }

  const layout = (step: Step) => {
    const { overlay, blocker, ring, card } = parts

    if (!card) return

    const hole = measure(step)
    const radius = step.radius ?? options().radius ?? DEFAULT_RADIUS
    const size = { width: card.offsetWidth, height: card.offsetHeight }
    const viewport = { width: innerWidth, height: innerHeight }
    const spot = placeCard(hole, size, viewport, step.placement ?? options().placement ?? 'auto')
    const key = JSON.stringify([hole, spot, viewport, Boolean(overlay)])

    if (key === lastLayout) return

    lastLayout = key

    const box = hole ?? { x: innerWidth / 2, y: innerHeight / 2, width: 0, height: 0 }

    if (overlay) overlay.style.clipPath = `path(evenodd, '${holePath(box, radius)}')`

    if (ring) ring.hidden = !hole

    if (blocker) blocker.hidden = !hole || Boolean(step.interactive)

    for (const layer of [ring, blocker]) {
      if (!layer) continue

      layer.style.translate = `${box.x}px ${box.y}px`
      layer.style.width = `${box.width}px`
      layer.style.height = `${box.height}px`
      layer.style.borderRadius = `${radius}px`
    }

    card.dataset.side = spot.side
    card.style.translate = `${Math.round(spot.x)}px ${Math.round(spot.y)}px`
  }

  const track = () => {
    const { step } = controller.getState()

    frame = requestAnimationFrame(track)

    if (!step) return

    onFrame?.()
    keepReachable()
    refreshTarget(step)
    layout(step)
  }

  const trapTab = (event: KeyboardEvent, card: HTMLElement) => {
    const elements = focusablesOf(card)
    const scope = card.getRootNode() as Document | ShadowRoot
    const focused = scope.activeElement ?? document.activeElement
    const position = elements.findIndex((item) => item === focused)
    const edge = event.shiftKey ? 0 : elements.length - 1

    if (position !== -1 && position !== edge) return

    event.preventDefault()
    elements.at(event.shiftKey ? -1 : 0)?.focus()
  }

  const onArrow = (event: KeyboardEvent) => {
    const path = event.composedPath()
    const origin = path[0]
    const isTaken = origin instanceof Element && origin.closest(USES_ARROWS)
    const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey

    if (!path.includes(host) || isTaken || hasModifier) return

    const isRtl = getComputedStyle(host).direction === 'rtl'
    const isForward = (event.key === 'ArrowRight') !== isRtl

    event.preventDefault()
    void (isForward ? controller.next() : controller.previous())
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const { step } = controller.getState()

    if (!step || event.isComposing) return

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()

      if (options().skippable ?? true) void controller.skip()
    }

    if (event.key === 'Tab' && parts.card && !step.interactive) trapTab(event, parts.card)

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') onArrow(event)
  }

  const keepInside = (event: Event) => event.stopPropagation()

  const show = () => {
    const state = controller.getState()
    const isFirst = frame === 0

    if (!state.step) return

    element = state.element
    lastLayout = ''
    mount()
    keepReachable()

    if (element) bringIntoView(element)

    host.toggleAttribute('data-moving', !isFirst)
    clearTimeout(moveTimer)
    moveTimer = window.setTimeout(() => host.removeAttribute('data-moving'), MOVE_TIME)
    layout(state.step)

    const { card } = parts
    const focusTarget = card?.querySelector<HTMLElement>('[data-tour-next]')

    if (card) (focusTarget ?? focusablesOf(card)[0] ?? card).focus({ preventScroll: true })

    if (!isFirst) return

    window.addEventListener('keydown', onKeyDown, true)

    for (const name of ['pointerdown', 'mousedown', 'touchstart', 'focusin']) {
      host.addEventListener(name, keepInside)
    }

    frame = requestAnimationFrame(track)
  }

  const destroy = () => {
    cancelAnimationFrame(frame)
    clearTimeout(moveTimer)
    window.removeEventListener('keydown', onKeyDown, true)
    host.remove()
  }

  const setPart: TourStage['setPart'] = (name, node) => {
    parts[name] = node
  }

  return { host, parts, setPart, show, destroy }
}

export function mediaType(src: string) {
  const path = src.split(/[?#]/)[0] ?? ''

  if (/\.gif$/i.test(path) || src.startsWith('data:image/gif')) return 'gif'

  if (/\.(mp4|webm|mov|ogv)$/i.test(path) || src.startsWith('data:video/')) return 'video'

  return 'image'
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
