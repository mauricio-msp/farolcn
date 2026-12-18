import type { TourController, TourOptions, TourState, TourStepOptions } from '@/core'

export type TourMedia = {
  src: string
  alt: string
  type?: 'image' | 'gif' | 'video'
  poster?: string
  width?: number
  height?: number
}

export type TourExample = string | { text: string; label?: string; code?: boolean }

export type TourStep = TourStepOptions & {
  title: string
  description?: string
  examples?: TourExample[]
  media?: TourMedia
  content?: (container: HTMLElement) => void | (() => void)
}

export type TourLabels = {
  next: string
  previous: string
  skip: string
  finish: string
  examples: string
  play: string
  pause: string
  progress: (current: number, total: number) => string
  step: (step: number) => string
}

export type TourTheme = 'auto' | 'light' | 'dark'

export type CreateTourOptions = TourOptions & {
  steps: TourStep[] | (() => TourStep[])
  labels?: Partial<TourLabels>
  theme?: TourTheme
  arrow?: boolean
  progress?: 'text' | 'dots'
  buttons?: 'text' | 'icons'
  className?: string
}

export type Tour = Omit<TourController<TourStep>, 'getState' | 'sync'> & {
  readonly state: TourState<TourStep>
}
