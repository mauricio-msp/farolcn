import { useId } from 'react'

import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  const gradientId = useId()

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('size-7', className)}>
      <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="60" y2="60">
        <stop stopColor="#fbbf24" />
        <stop offset="0.5" stopColor="#f97316" />
        <stop offset="1" stopColor="#e11d48" />
      </linearGradient>

      <path
        fill={`url(#${gradientId})`}
        fillRule="evenodd"
        d="M14 4H50A10 10 0 0 1 60 14V30H40A10 10 0 0 0 30 40V60H14A10 10 0 0 1 4 50V14A10 10 0 0 1 14 4ZM24 13A9 9 0 0 0 24 31A9 9 0 0 0 24 13Z"
      />

      <rect x="35" y="35" width="25" height="25" rx="7" fill={`url(#${gradientId})`} />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-foreground', className)}>
      <LogoMark />

      <span className="font-logo text-xl leading-none font-bold tracking-tighter">
        farol<span className="font-normal">cn</span>
      </span>
    </span>
  )
}
