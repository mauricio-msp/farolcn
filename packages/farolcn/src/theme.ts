import type { TourTheme } from '@/types'

export function resolveTheme(theme: TourTheme): 'light' | 'dark' {
  if (theme !== 'auto') return theme

  const roots = [document.documentElement, document.body]

  for (const root of roots) {
    const named = root.dataset.theme

    if (root.classList.contains('dark') || named === 'dark') return 'dark'

    if (root.classList.contains('light') || named === 'light') return 'light'
  }

  const schemes = getComputedStyle(document.documentElement).colorScheme.split(' ')

  if (!schemes.includes('dark')) return 'light'

  if (!schemes.includes('light')) return 'dark'

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
