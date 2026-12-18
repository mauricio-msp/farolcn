import { createElement } from '@/element'
import { createMedia } from '@/media'
import type { CreateTourOptions, TourExample, TourLabels, TourStep } from '@/types'

export type CardActions = {
  next: () => Promise<void>
  previous: () => Promise<void>
  skip: () => Promise<void>
  goTo: (index: number) => Promise<void>
}

export type CardOptions = Pick<CreateTourOptions, 'progress' | 'buttons'> & {
  step: TourStep
  index: number
  total: number
  labels: TourLabels
  skippable: boolean
  actions: CardActions
}

function createExample(example: TourExample) {
  const { text, label, code } =
    typeof example === 'string' ? { text: example, label: undefined, code: false } : example

  return createElement('li', { class: 'example', part: 'example' }, [
    label ? createElement('span', { class: 'example-label' }, [label]) : null,
    code ? createElement('code', {}, [text]) : text,
  ])
}

function createButton(name: string, label: string, action: () => Promise<void>) {
  const attributes = { type: 'button', class: name, part: `button ${name}` }
  const button = createElement('button', attributes, [label])

  button.addEventListener('click', () => void action())

  return button
}

function createProgress({ index, total, labels, progress, actions }: CardOptions) {
  if (progress !== 'dots') {
    const attributes = { class: 'progress', part: 'progress' }

    return createElement('span', attributes, [labels.progress(index + 1, total)])
  }

  const dots = Array.from({ length: total }, (_, position) => {
    const isCurrent = position === index

    const dot = createElement('button', {
      type: 'button',
      class: 'dot',
      part: 'dot',
      'aria-label': labels.step(position + 1),
      'aria-current': isCurrent ? 'step' : undefined,
    })

    if (!isCurrent) dot.addEventListener('click', () => void actions.goTo(position))

    return dot
  })

  return createElement('div', { class: 'progress dots', part: 'dots' }, dots)
}

function showAsIcon(button: HTMLElement, icon: string) {
  button.setAttribute('aria-label', button.textContent ?? '')
  button.replaceChildren()
  button.classList.add('icon', icon)
}

function createBody(
  { title, description, examples, media, content }: TourStep,
  labels: TourLabels,
) {
  const body: Node[] = []

  if (media) body.push(createMedia(media, labels))

  body.push(createElement('h2', { id: 'title', class: 'title', part: 'title' }, [title]))

  if (description) {
    const attributes = { id: 'description', class: 'description', part: 'description' }

    body.push(createElement('p', attributes, [description]))
  }

  if (examples?.length) {
    const attributes = {
      class: 'examples',
      part: 'examples',
      role: 'list',
      'aria-label': labels.examples,
    }

    body.push(createElement('ul', attributes, examples.map(createExample)))
  }

  if (content) body.push(createElement('slot', { name: 'content' }))

  return body
}

export function createCard(options: CardOptions) {
  const { step, index, total, labels, skippable, buttons, actions } = options
  const isLast = index === total - 1
  const primary = createButton('primary', isLast ? labels.finish : labels.next, actions.next)
  const previous = index > 0 ? createButton('previous', labels.previous, actions.previous) : null

  primary.dataset.tourNext = ''

  if (buttons === 'icons') {
    showAsIcon(primary, isLast ? 'check' : 'forward')

    if (previous) showAsIcon(previous, 'back')
  }

  const footer = createElement('div', { class: 'footer', part: 'footer' }, [
    createProgress(options),
    skippable && !isLast ? createButton('skip', labels.skip, actions.skip) : null,
    previous,
    primary,
  ])

  const attributes = {
    class: 'card',
    part: 'card',
    role: 'dialog',
    tabindex: -1,
    'aria-modal': step.interactive ? undefined : 'true',
    'aria-labelledby': 'title',
    'aria-describedby': step.description ? 'description' : undefined,
  }

  return createElement('div', attributes, [...createBody(step, labels), footer])
}
