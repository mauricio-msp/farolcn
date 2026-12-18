import { describe, expect, it } from 'vitest'

import { createTour, en, ptBR } from '@/index'
import { mediaType, placeArrow, placeCard } from '@/core'

const viewport = { width: 1000, height: 800 }
const card = { width: 300, height: 200 }

describe('placeCard', () => {
  it('puts the card below the target by default', () => {
    const hole = { x: 400, y: 100, width: 100, height: 40 }

    expect(placeCard(hole, card, viewport, 'auto')).toEqual({ side: 'bottom', x: 300, y: 152 })
  })

  it('flips to the opposite side when the asked side has no room', () => {
    const hole = { x: 400, y: 700, width: 100, height: 40 }

    expect(placeCard(hole, card, viewport, 'bottom').side).toBe('top')
    expect(placeCard({ ...hole, x: 20, y: 300 }, card, viewport, 'left').side).toBe('right')
  })

  it('keeps the card inside of the viewport', () => {
    const corner = placeCard({ x: 0, y: 0, width: 20, height: 20 }, card, viewport, 'bottom')
    const huge = placeCard({ x: 0, y: 0, width: 1000, height: 800 }, card, viewport, 'auto')

    expect(corner.x).toBe(12)
    expect(huge.x).toBeGreaterThanOrEqual(12)
    expect(huge.y + card.height).toBeLessThanOrEqual(viewport.height - 12)
  })

  it('centers the card when the step has no target', () => {
    expect(placeCard(null, card, viewport, 'auto')).toEqual({ side: 'center', x: 350, y: 300 })
  })
})

describe('placeArrow', () => {
  const pointOf = (hole: Parameters<typeof placeArrow>[0], side: 'auto' | 'right' = 'auto') =>
    placeArrow(hole, card, placeCard(hole, card, viewport, side))

  it('points at the middle of the target from the edge of the card', () => {
    expect(pointOf({ x: 400, y: 100, width: 100, height: 40 })).toEqual({ x: 150, y: 0 })
    expect(pointOf({ x: 400, y: 300, width: 100, height: 40 }, 'right')).toEqual({ x: 0, y: 100 })
  })

  it('stops before the corner of the card', () => {
    expect(pointOf({ x: 0, y: 100, width: 10, height: 10 })).toEqual({ x: 20, y: 0 })
  })

  it('hides without a target, and when the card covers it', () => {
    expect(pointOf(null)).toBeNull()
    expect(pointOf({ x: 0, y: 0, width: 1000, height: 800 })).toBeNull()
  })
})

describe('mediaType', () => {
  it('reads the type from the address', () => {
    expect(mediaType('/a.GIF?v=2')).toBe('gif')
    expect(mediaType('/a.webm#t=2')).toBe('video')
    expect(mediaType('/a.png')).toBe('image')
  })
})

describe('labels', () => {
  it('translates every label', () => {
    expect(Object.keys(ptBR)).toEqual(Object.keys(en))
  })
})

describe('on a server', () => {
  it('does nothing without a document', async () => {
    const tour = createTour({ id: 'server', steps: [{ target: '#a', title: 'A' }] })

    await tour.start()

    expect(await tour.startOnce()).toBe(false)
    expect(tour.state.isOpen).toBe(false)
  })
})
