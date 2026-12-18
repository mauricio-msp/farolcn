'use client'

import { Input } from '@/components/ui/input'
import {
  Tour,
  TourContent,
  TourDescription,
  TourExample,
  TourExamples,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourProvider,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'

export default function TourSnippets() {
  return (
    <TourProvider>
      <div className="flex w-full max-w-lg gap-2 self-start pt-4">
        <Input id="filter" aria-label="Filter orders" placeholder="Filter orders" />

        <TourTrigger tour="snippets" variant="outline">
          How it works
        </TourTrigger>
      </div>

      <Tour id="snippets">
        <TourOverlay />

        <TourStep target="#filter">
          <TourContent>
            <TourHeader>
              <TourTitle>Filter like a pro</TourTitle>
              <TourDescription>It looks at the name and at the status.</TourDescription>
            </TourHeader>

            <TourExamples>
              <TourExample>Ana Prado</TourExample>

              <TourExample label="Only open orders" code>
                status:open
              </TourExample>

              <TourExample label="Above a price" code>
                total:&gt;100
              </TourExample>
            </TourExamples>

            <TourFooter>
              <TourNext finish="Got it" />
            </TourFooter>
          </TourContent>
        </TourStep>
      </Tour>
    </TourProvider>
  )
}
