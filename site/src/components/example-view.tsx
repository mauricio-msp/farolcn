'use client'

import { Suspense, useEffect } from 'react'

import { liveExamples } from '@/components/live-example'
import type { ExampleName } from '@/lib/examples'

export function ExampleView({ name }: { name: ExampleName }) {
  const Live = liveExamples[name]

  useEffect(() => {
    const syncTheme = ({ key, newValue }: StorageEvent) => {
      if (key === 'theme') document.documentElement.classList.toggle('dark', newValue === 'dark')
    }

    window.addEventListener('storage', syncTheme)

    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  return (
    <Suspense>
      <Live />
    </Suspense>
  )
}
