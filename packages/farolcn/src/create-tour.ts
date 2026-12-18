import { createCard } from '@/card'
import { createTourController, createTourStage, type TourStage } from '@/core'
import { createElement } from '@/element'
import { en } from '@/labels'
import { styles } from '@/styles'
import { resolveTheme } from '@/theme'
import type { CreateTourOptions, Tour, TourStep } from '@/types'

export function createTour(options: CreateTourOptions): Tour {
  const labels = { ...en, ...options.labels }

  let steps: TourStep[] = []
  let stage: TourStage | null = null
  let shown = 0
  let cleanContent: (() => void) | void

  const controller = createTourController<TourStep>({
    steps: () => steps,
    options: () => options,
  })

  const refreshTheme = () => {
    const theme = resolveTheme(options.theme ?? 'auto')

    if (stage && stage.host.dataset.theme !== theme) stage.host.dataset.theme = theme
  }

  const openStage = () => {
    const next = createTourStage(controller, () => options, refreshTheme)
    const root = next.host.attachShadow({ mode: 'open' })
    const sheet = new CSSStyleSheet()

    if (options.className) next.host.className = options.className

    sheet.replaceSync(styles)
    root.adoptedStyleSheets = [sheet]
    next.parts.overlay = createElement('div', { class: 'overlay', part: 'overlay' })
    next.parts.blocker = createElement('div', { class: 'blocker', hidden: true })
    next.parts.ring = createElement('div', { class: 'ring', part: 'ring', hidden: true })
    root.append(next.parts.overlay, next.parts.blocker, next.parts.ring)

    if (options.arrow) {
      next.parts.arrow = createElement('span', { class: 'arrow', part: 'arrow', hidden: true })
      root.append(next.parts.arrow)
    }

    return next
  }

  const clearContent = () => {
    cleanContent?.()
    cleanContent = undefined
    stage?.host.replaceChildren()
  }

  const closeStage = () => {
    clearContent()
    stage?.destroy()
    stage = null
    shown = 0
  }

  const renderStep = (step: TourStep) => {
    stage ??= openStage()
    clearContent()
    stage.parts.card?.remove()

    const { index, total } = controller.getState()

    const card = createCard({
      step,
      index,
      total,
      labels,
      skippable: options.skippable ?? true,
      progress: options.progress,
      buttons: options.buttons,
      actions: controller,
    })

    stage.parts.card = card
    stage.host.shadowRoot?.insertBefore(card, stage.parts.arrow)

    if (step.content) {
      const container = createElement('div', { slot: 'content' })

      stage.host.append(container)
      cleanContent = step.content(container)
    }

    refreshTheme()
    stage.show()
  }

  controller.subscribe(() => {
    const { isOpen, isMoving, step, visit } = controller.getState()

    if (!isOpen) closeStage()

    stage?.parts.card?.setAttribute('aria-busy', String(isMoving))

    if (!step || visit === shown) return

    shown = visit
    renderStep(step)
  })

  const prepare = () => {
    steps = typeof options.steps === 'function' ? options.steps() : options.steps
  }

  const { getState, sync: _sync, start, startOnce, ...controls } = controller

  return {
    ...controls,
    get state() {
      return getState()
    },
    start: async (index) => {
      await controller.stop()
      prepare()

      return start(index)
    },
    startOnce: async () => {
      if (!getState().isOpen) prepare()

      return startOnce()
    },
  }
}
