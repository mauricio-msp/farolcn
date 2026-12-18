'use client'

import { useState } from 'react'

import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrevious,
  TourProvider,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'

export default function TourWaiting() {
  const [isReady, setIsReady] = useState(false)

  const loadReport = () => {
    setTimeout(() => setIsReady(true), 1200)
  }

  return (
    <TourProvider>
      <div className="w-full max-w-md space-y-4 rounded-xl border bg-background p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Report</h2>

          <TourTrigger tour="waiting" variant="outline">
            Take the tour
          </TourTrigger>
        </div>

        {isReady ? (
          <p data-tour="report" className="rounded-lg border p-4 text-sm">
            128 orders this week, 12 more than the last one.
          </p>
        ) : (
          <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">Not loaded yet.</p>
        )}
      </div>

      <Tour id="waiting">
        <TourOverlay />

        <TourStep>
          <TourContent>
            <TourHeader>
              <TourTitle>The report takes a moment</TourTitle>
              <TourDescription>Choose Next. The tour loads it and waits.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target="[data-tour=report]" before={loadReport} waitFor={5000}>
          <TourContent>
            <TourHeader>
              <TourTitle>Here it is</TourTitle>
              <TourDescription>The card came as soon as the report did.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourPrevious />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>
      </Tour>
    </TourProvider>
  )
}
