import { mediaType, prefersReducedMotion } from '@/core'
import { createElement } from '@/element'
import type { TourLabels, TourMedia } from '@/types'

function createVideo(media: TourMedia) {
  const video = createElement('video', {
    part: 'media',
    src: media.src,
    poster: media.poster,
    width: media.width,
    height: media.height,
    'aria-label': media.alt,
    controls: true,
    loop: true,
    playsinline: true,
  })

  video.muted = true
  video.autoplay = !prefersReducedMotion()

  return video
}

function createImage(media: TourMedia) {
  return createElement('img', {
    part: 'media',
    src: media.src,
    alt: media.alt,
    width: media.width,
    height: media.height,
  })
}

function createGif(media: TourMedia, labels: TourLabels, figure: HTMLElement) {
  const image = createImage(media)
  const still = createElement('canvas', { part: 'media', role: 'img', 'aria-label': media.alt })
  const toggle = createElement('button', { type: 'button', part: 'media-toggle', class: 'toggle' })

  const setPaused = (paused: boolean) => {
    figure.toggleAttribute('data-paused', paused)
    toggle.setAttribute('aria-label', paused ? labels.play : labels.pause)
  }

  const drawStill = () => {
    still.width = image.naturalWidth
    still.height = image.naturalHeight
    still.getContext('2d')?.drawImage(image, 0, 0)
  }

  image.addEventListener('load', drawStill)
  toggle.addEventListener('click', () => setPaused(!figure.hasAttribute('data-paused')))
  setPaused(prefersReducedMotion())

  return [image, still, toggle]
}

export function createMedia(media: TourMedia, labels: TourLabels) {
  const figure = createElement('div', { class: 'media' })
  const type = media.type ?? mediaType(media.src)

  if (type === 'gif') figure.append(...createGif(media, labels, figure))

  if (type === 'video') figure.append(createVideo(media))

  if (type === 'image') figure.append(createImage(media))

  figure.addEventListener('error', () => figure.remove(), true)

  return figure
}
