import { expect, it } from 'vitest'

import script from '../../dist/farolcn.iife.js?url'

it('works from a script tag', async () => {
  const element = document.createElement('script')

  element.src = script

  const loaded = new Promise((resolve) => element.addEventListener('load', resolve))

  document.head.append(element)
  await loaded

  const { createTour } = (window as unknown as { farolcn: typeof import('farolcn') }).farolcn
  const tour = createTour({ steps: [{ title: 'Plain HTML' }] })

  await tour.start()
  expect(document.querySelector('[data-farolcn]')).not.toBeNull()
  await tour.finish()
  expect(document.querySelector('[data-farolcn]')).toBeNull()
})
