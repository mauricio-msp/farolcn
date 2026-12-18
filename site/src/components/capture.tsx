import Image from 'next/image'

import { cn } from '@/lib/utils'

interface CaptureProps {
  name: string
  alt: string
  className?: string
}

export function Capture({ name, alt, className }: CaptureProps) {
  return ['light', 'dark'].map((theme) => (
    <Image
      key={theme}
      src={`/previews/${name}-${theme}.webp`}
      alt={alt}
      width={960}
      height={640}
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      data-theme-image={theme}
      className={cn(
        'data-[theme-image=dark]:hidden dark:data-[theme-image=dark]:block dark:data-[theme-image=light]:hidden',
        className,
      )}
    />
  ))
}
