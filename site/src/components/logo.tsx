'use client'

import { useId, useState, type AnimationEvent } from 'react'

import { logoPaths } from '@/lib/logo-paths'
import { cn } from '@/lib/utils'

const BEAM_ANIMATION = 'farol-ray'

function Stops() {
  return (
    <>
      <stop stopColor="var(--from)" />
      <stop offset="0.5" stopColor="var(--mid)" />
      <stop offset="1" stopColor="var(--to)" />
    </>
  )
}

function Tower({ id }: { id: string }) {
  return (
    <>
      <circle className="lamp" cx="32" cy="17.5" r="5.6" fill="var(--glass)" />
      <path d={logoPaths.roof} fill="var(--ink)" />
      <path d="M32 1.5V5" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="22.5" y="22.5" width="19" height="4" rx="2" fill="var(--ink)" />
      <path d={logoPaths.tower} fill={`url(#${id}-tower)`} />
      <rect x="17" y="57.5" width="30" height="5" rx="2.5" fill="var(--ink)" />
    </>
  )
}

export function LogoMark({ className }: { className?: string }) {
  const id = useId()
  const [isPlaying, setIsPlaying] = useState(true)

  return (
    <svg
      viewBox="12 0 40 64"
      aria-hidden="true"
      data-playing={isPlaying || undefined}
      onPointerEnter={() => setIsPlaying(true)}
      onAnimationEnd={({ animationName }) => {
        if (animationName === BEAM_ANIMATION) setIsPlaying(false)
      }}
      className={cn('farol', className)}
    >
      <defs>
        <linearGradient
          id={`${id}-tower`}
          gradientUnits="userSpaceOnUse"
          x1="26"
          y1="28"
          x2="40"
          y2="56"
        >
          <Stops />
        </linearGradient>

        <linearGradient id={`${id}-beam`} gradientUnits="userSpaceOnUse" x1="32" x2="96">
          <stop stopColor="var(--beam)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--beam)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path className="ray" d="M32 15L96 -2V37L32 20Z" fill={`url(#${id}-beam)`} />
      <Tower id={id} />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  const id = useId()
  const [isPlaying, setIsPlaying] = useState(true)

  const onAnimationEnd = ({ animationName }: AnimationEvent) => {
    if (animationName === BEAM_ANIMATION) setIsPlaying(false)
  }

  return (
    <svg
      viewBox="0 0 216 64"
      aria-hidden="true"
      data-playing={isPlaying || undefined}
      onPointerEnter={() => setIsPlaying(true)}
      onAnimationEnd={onAnimationEnd}
      className={cn('farol -ml-2 h-8 w-auto', className)}
    >
      <defs>
        <linearGradient
          id={`${id}-tower`}
          gradientUnits="userSpaceOnUse"
          x1="26"
          y1="28"
          x2="40"
          y2="56"
        >
          <Stops />
        </linearGradient>

        <linearGradient
          id={`${id}-word`}
          gradientUnits="userSpaceOnUse"
          x1="62"
          y1="20"
          x2="204"
          y2="52"
        >
          <Stops />
        </linearGradient>

        <linearGradient id={`${id}-beam`} gradientUnits="userSpaceOnUse" x1="32" x2="212">
          <stop stopColor="var(--beam)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--beam)" stopOpacity="0" />
        </linearGradient>

        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="-30" width="240" height="130">
          <path className="ray" d={logoPaths.beam} fill="#fff" />
        </mask>
      </defs>

      <path className="ray" d={logoPaths.beam} fill={`url(#${id}-beam)`} />
      <path d={logoPaths.word} fill="var(--ink)" />

      <g className="lit">
        <path d={logoPaths.word} fill={`url(#${id}-word)`} mask={`url(#${id}-mask)`} />
      </g>

      <path className="cn" d={logoPaths.cn} fill={`url(#${id}-word)`} />

      <path
        className="found"
        d={logoPaths.corners}
        fill="none"
        stroke="var(--mid)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      <Tower id={id} />
    </svg>
  )
}
