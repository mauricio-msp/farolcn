import { createElement } from '@/element'
import { createMedia } from '@/media'
import type { TourExample, TourLabels, TourStep } from '@/types'

export type CardActions = {
  next: () => Promise<void>
  previous: () => Promise<void>
  skip: () => Promise<void>
}

export type CardOptions = {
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

export function createCard({ step, index, total, labels, skippable, actions }: CardOptions) {
  const isLast = index === total - 1
  const primary = createButton('primary', isLast ? labels.finish : labels.next, actions.next)
  const progress = labels.progress(index + 1, total)

  primary.dataset.tourNext = ''

  const footer = createElement('div', { class: 'footer', part: 'footer' }, [
    createElement('span', { class: 'progress', part: 'progress' }, [progress]),
    skippable && !isLast ? createButton('skip', labels.skip, actions.skip) : null,
    index > 0 ? createButton('previous', labels.previous, actions.previous) : null,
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
