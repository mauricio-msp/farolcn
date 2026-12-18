'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'

import type { TourController, TourOptions, TourStepOptions } from '@/lib/tour'

export type RegisteredStep = TourStepOptions & { stepId: string }

export type TourRecord = {
  controller: TourController<RegisteredStep>
  getOptions: () => TourOptions
  setOptions: (options: TourOptions) => void
  setStep: (stepId: string, options: TourStepOptions) => void
  mountStep: (stepId: string, marker: Element) => () => void
}

export const TourRegistryContext = createContext<((id: string) => TourRecord) | null>(null)

export const TourIdContext = createContext<string | null>(null)

export function useTourRecord(id?: string) {
  const getRecord = useContext(TourRegistryContext)
  const currentId = useContext(TourIdContext)
  const tourId = id ?? currentId

  if (!getRecord) throw new Error('useTour needs a <TourProvider> above it.')

  if (!tourId) throw new Error('useTour needs an id when it is outside of <Tour>.')

  return getRecord(tourId)
}

export function useTour(id?: string) {
  const { controller } = useTourRecord(id)
  const state = useSyncExternalStore(controller.subscribe, controller.getState, controller.getState)

  return {
    ...state,
    isFirst: state.index <= 0,
    isLast: state.index === state.total - 1,
    start: controller.start,
    startOnce: controller.startOnce,
    next: controller.next,
    previous: controller.previous,
    goTo: controller.goTo,
    skip: controller.skip,
    finish: controller.finish,
    stop: controller.stop,
    reset: controller.reset,
  }
}
