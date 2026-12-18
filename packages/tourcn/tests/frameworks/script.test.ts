import { expect, it } from 'vitest'

import script from '../../dist/tourcn.iife.js?url'

it('works from a script tag', async () => {
  const element = document.createElement('script')

  element.src = script

  const loaded = new Promise((resolve) => element.addEventListener('load', resolve))

  document.head.append(element)
  await loaded

  const { createTour } = (window as unknown as { tourcn: typeof import('tourcn') }).tourcn
  const tour = createTour({ steps: [{ title: 'Plain HTML' }] })

  await tour.start()
  expect(document.querySelector('[data-tourcn]')).not.toBeNull()
  await tour.finish()
  expect(document.querySelector('[data-tourcn]')).toBeNull()
})
