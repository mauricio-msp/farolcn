'use client'

import { Button } from '@/components/ui/button'
import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourNext,
  TourOverlay,
  TourProvider,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'

export default function TourStyled() {
  return (
    <TourProvider>
      <div className="flex gap-2">
        <Button id="publish" variant="outline">
          Publish
        </Button>

        <TourTrigger tour="styled">What is new</TourTrigger>
      </div>

      <Tour id="styled" padding={4} radius={12}>
        <TourOverlay className="bg-transparent" ringClassName="border-primary" />

        <TourStep target="#publish" placement="top">
          <TourContent className="w-64 gap-2 border-primary bg-primary text-primary-foreground">
            <TourTitle>One click to publish</TourTitle>

            <TourDescription className="text-primary-foreground">
              Your page goes live in seconds.
            </TourDescription>

            <TourFooter>
              <TourNext variant="secondary" finish="Nice" />
            </TourFooter>
          </TourContent>
        </TourStep>
      </Tour>
    </TourProvider>
  )
}
