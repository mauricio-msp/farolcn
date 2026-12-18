'use client'

import { Button } from '@/components/ui/button'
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
import { useTour } from '@/hooks/use-tour'

const STEPS = [
  { tool: 'draw', title: 'Draw', description: 'Free lines, with the mouse or a pen.' },
  { tool: 'write', title: 'Write', description: 'Click anywhere and type.' },
  { tool: 'share', title: 'Share', description: 'Send a link to your team.' },
]

function Dots() {
  const { index, total, goTo } = useTour()

  return (
    <div className="mr-auto flex">
      {Array.from({ length: total }, (_, position) => (
        <button
          key={position}
          type="button"
          aria-label={`Step ${position + 1}`}
          aria-current={position === index ? 'step' : undefined}
          onClick={() => void goTo(position)}
          className="group grid size-6 place-items-center rounded-full"
        >
          <span className="h-2 w-2 rounded-full bg-muted-foreground/50 transition-[width] group-aria-[current=step]:w-4 group-aria-[current=step]:bg-primary" />
        </button>
      ))}
    </div>
  )
}

export default function TourFromData() {
  return (
    <TourProvider>
      <div className="flex gap-2 rounded-xl border bg-background p-2">
        {STEPS.map(({ tool, title }) => (
          <Button key={tool} variant="ghost" data-tool={tool}>
            {title}
          </Button>
        ))}

        <TourTrigger tour="from-data" variant="secondary">
          Help
        </TourTrigger>
      </div>

      <Tour id="from-data">
        <TourOverlay />

        {STEPS.map(({ tool, title, description }) => (
          <TourStep key={tool} target={`[data-tool=${tool}]`}>
            <TourContent>
              <TourHeader>
                <TourTitle>{title}</TourTitle>
                <TourDescription>{description}</TourDescription>
              </TourHeader>

              <TourFooter>
                <Dots />
                <TourPrevious />
                <TourNext />
              </TourFooter>
            </TourContent>
          </TourStep>
        ))}
      </Tour>
    </TourProvider>
  )
}
