'use client'

import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourMedia,
  TourNext,
  TourOverlay,
  TourPrevious,
  TourProgress,
  TourProvider,
  TourSkip,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'

const NUMBERS = [
  { label: 'Orders', value: '128' },
  { label: 'Revenue', value: '$ 4,210' },
  { label: 'Customers', value: '64' },
]

export default function TourWelcome() {
  return (
    <TourProvider>
      <div className="w-full max-w-lg space-y-4 rounded-xl border bg-background p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">This week</h2>
          <TourTrigger tour="welcome">Show me around</TourTrigger>
        </div>

        <dl id="numbers" className="grid grid-cols-3 gap-3">
          {NUMBERS.map(({ label, value }) => (
            <div key={label} className="rounded-lg border p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Tour id="welcome">
        <TourOverlay />

        <TourStep>
          <TourContent>
            <TourMedia
              src="/media/new-order.gif"
              alt="A pointer opens a form and saves it"
              width={640}
              height={360}
            />

            <TourHeader>
              <TourTitle>Welcome</TourTitle>
              <TourDescription>This is how you create an order.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourProgress />
              <TourSkip />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target="#numbers">
          <TourContent>
            <TourMedia
              src="/media/report.png"
              alt="Bars growing from Monday to Friday"
              width={640}
              height={360}
            />

            <TourHeader>
              <TourTitle>Follow the week</TourTitle>
              <TourDescription>These numbers change with every order.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourProgress />
              <TourPrevious />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>
      </Tour>
    </TourProvider>
  )
}
