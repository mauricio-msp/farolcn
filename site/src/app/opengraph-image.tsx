import { ImageResponse } from 'next/og'

import { logoPaths } from '@/lib/logo-paths'
import { site } from '@/lib/site'

export const alt = `${site.name}: tours guiados para deixar do seu jeito`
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
      <svg width="324" height="96" viewBox="0 0 216 64">
        <linearGradient id="tower" gradientUnits="userSpaceOnUse" x1="26" y1="28" x2="40" y2="56">
          <stop stopColor="#f59e0b" />
          <stop offset="0.5" stopColor="#ea580c" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>

        <linearGradient id="word" gradientUnits="userSpaceOnUse" x1="62" y1="20" x2="204" y2="52">
          <stop stopColor="#f59e0b" />
          <stop offset="0.5" stopColor="#ea580c" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>

        <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="32" y1="0" x2="212" y2="0">
          <stop stopColor="#f59e0b" stopOpacity="0.85" />
          <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>

        <path transform="rotate(7.9 32 17.5)" d={logoPaths.beam} fill="url(#beam)" />
        <path d={logoPaths.word} fill="#141014" />
        <path d={logoPaths.cn} fill="url(#word)" />

        <path
          d={logoPaths.corners}
          fill="none"
          stroke="#ea580c"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        <circle cx="32" cy="17.5" r="5.6" fill="#fbbf24" />
        <path d={logoPaths.roof} fill="#141014" />
        <path d="M32 1.5V5" stroke="#141014" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="22.5" y="22.5" width="19" height="4" rx="2" fill="#141014" />
        <path d={logoPaths.tower} fill="url(#tower)" />
        <rect x="17" y="57.5" width="30" height="5" rx="2.5" fill="#141014" />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ fontSize: 96, lineHeight: 1.05, letterSpacing: -4 }}>
          Tours guiados para deixar do seu jeito
        </div>

        <div style={{ fontSize: 34, color: '#666666' }}>
          Componentes para React e uma versão em JS puro
        </div>
      </div>
    </div>,
    size,
  )
}
