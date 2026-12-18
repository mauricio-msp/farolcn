import { mkdir } from 'node:fs/promises'

import sharp from 'sharp'

const WIDTH = 640
const HEIGHT = 360
const OUTPUT = 'public/media'
const ACTION = `<linearGradient id="action" x2="1" y2="1"><stop stop-color="#c2410c"/><stop offset="1" stop-color="#be123c"/></linearGradient>`

interface Frame {
  x: number
  y: number
  form?: boolean
  text?: number
  saved?: boolean
  pressed?: boolean
  delay: number
}

const row = (y: number, color = '#e5e5e5') =>
  `<rect x="40" y="${y}" width="560" height="34" rx="6" fill="${color}"/>`

const pointer = ({ x, y, pressed }: Frame) => `
  ${pressed ? `<circle cx="${x}" cy="${y}" r="20" fill="#171717" opacity="0.25"/>` : ''}
  <path transform="translate(${x} ${y})" d="M0 0V24L6 18L10 28L15 26L11 16H19Z" fill="#171717" stroke="#fff" stroke-width="2"/>`

const form = ({ text = 0, pressed }: Frame) => `
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#000" opacity="0.35"/>
  <rect x="170" y="80" width="300" height="200" rx="14" fill="#fff"/>
  <rect x="194" y="104" width="120" height="14" rx="7" fill="#171717"/>
  <rect x="194" y="140" width="252" height="40" rx="8" fill="#fff" stroke="#171717" stroke-width="2"/>
  <rect x="206" y="154" width="${text}" height="12" rx="6" fill="#525252"/>
  <rect x="194" y="216" width="110" height="38" rx="8" fill="${pressed ? '#9f1239' : 'url(#action)'}"/>
  <rect x="220" y="230" width="58" height="10" rx="5" fill="#fff"/>`

const draw = (frame: Frame) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    ${ACTION}
    <rect width="${WIDTH}" height="${HEIGHT}" fill="#f5f5f5"/>
    <rect x="40" y="36" width="130" height="20" rx="10" fill="#171717"/>
    <rect x="480" y="28" width="120" height="38" rx="8" fill="url(#action)"/>
    <rect x="508" y="42" width="64" height="10" rx="5" fill="#fff"/>
    ${frame.saved ? row(100, '#d4d4d4') : ''}
    ${row(frame.saved ? 144 : 100)}${row(frame.saved ? 188 : 144)}${row(frame.saved ? 232 : 188)}
    ${frame.form ? form(frame) : ''}
    ${pointer(frame)}
  </svg>`)

const between = (from: Frame, to: Frame, count: number) =>
  Array.from({ length: count }, (_, index) => {
    const progress = (index + 1) / count
    const eased = progress * progress * (3 - 2 * progress)

    return {
      ...from,
      x: Math.round(from.x + (to.x - from.x) * eased),
      y: Math.round(from.y + (to.y - from.y) * eased),
      delay: 50,
    }
  })

const start: Frame = { x: 300, y: 300, delay: 500 }
const atButton: Frame = { x: 540, y: 50, delay: 300 }
const inForm: Frame = { x: 540, y: 50, form: true, delay: 300 }
const atField: Frame = { x: 300, y: 165, form: true, delay: 200 }
const written: Frame = { ...atField, text: 130 }
const atSave: Frame = { x: 250, y: 238, form: true, text: 130, delay: 200 }

const frames: Frame[] = [
  start,
  ...between(start, atButton, 12),
  { ...atButton, pressed: true },
  inForm,
  ...between(inForm, atField, 10),
  ...Array.from({ length: 10 }, (_, index) => ({ ...atField, text: (index + 1) * 13, delay: 80 })),
  ...between(written, atSave, 8),
  { ...atSave, pressed: true },
  { x: 250, y: 238, saved: true, delay: 1600 },
]

const bars = [90, 130, 110, 170, 210]
  .map(
    (height, index) =>
      `<rect x="${100 + index * 94}" y="${300 - height}" width="62" height="${height}" rx="6" fill="${index === 4 ? 'url(#action)' : '#d4d4d4'}"/>`,
  )
  .join('')

const report = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  ${ACTION}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#f5f5f5"/>
  <rect x="80" y="300" width="480" height="3" fill="#525252"/>
  ${bars}
</svg>`

await mkdir(OUTPUT, { recursive: true })

const images = await Promise.all(frames.map((frame) => sharp(draw(frame)).png().toBuffer()))

await sharp(images, { join: { animated: true } })
  .gif({ delay: frames.map(({ delay }) => delay), loop: 0, colours: 64 })
  .toFile(`${OUTPUT}/new-order.gif`)

await sharp(Buffer.from(report)).png({ palette: true }).toFile(`${OUTPUT}/report.png`)
