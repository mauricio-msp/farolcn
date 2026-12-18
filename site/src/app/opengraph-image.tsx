import { ImageResponse } from 'next/og'

import { site } from '@/lib/site'

export const alt = `${site.name}: guided tours you can make your own`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 72,
        background: '#ffffff',
        color: '#0a0a0a',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 44 }}>
        <svg width="72" height="72" viewBox="0 0 64 64">
          <linearGradient id="farol" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="60" y2="60">
            <stop stopColor="#fbbf24" />
            <stop offset="0.5" stopColor="#f97316" />
            <stop offset="1" stopColor="#e11d48" />
          </linearGradient>

          <path
            fill="url(#farol)"
            fillRule="evenodd"
            d="M14 4H50A10 10 0 0 1 60 14V30H40A10 10 0 0 0 30 40V60H14A10 10 0 0 1 4 50V14A10 10 0 0 1 14 4ZM24 13A9 9 0 0 0 24 31A9 9 0 0 0 24 13Z"
          />

          <rect x="35" y="35" width="25" height="25" rx="7" fill="url(#farol)" />
        </svg>

        {site.name}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ fontSize: 96, lineHeight: 1.05, letterSpacing: -4 }}>
          Guided tours you can make your own
        </div>

        <div style={{ fontSize: 34, color: '#666666' }}>
          Components for React, and a version for vanilla JS
        </div>
      </div>
    </div>,
    size,
  )
}
