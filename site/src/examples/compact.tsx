'use client'

import { Archive, Pencil, Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Tour,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrevious,
  TourProvider,
  TourSkip,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'

const ACTIONS = [
  { id: 'edit', name: 'Edit', icon: Pencil, description: 'Change the text at any time.' },
  { id: 'send', name: 'Send', icon: Send, description: 'It goes out right away.' },
  { id: 'archive', name: 'Archive', icon: Archive, description: 'Out of the way, never lost.' },
]

export default function TourCompact() {
  return (
    <TourProvider>
      <div className="w-full max-w-md rounded-xl border bg-background">
        <div className="flex items-center gap-1 border-b p-2">
          {ACTIONS.map(({ id, name, icon: Icon }) => (
            <Button key={id} id={id} variant="ghost" size="icon" aria-label={name}>
              <Icon aria-hidden />
            </Button>
          ))}

          <TourTrigger tour="compact" variant="outline" className="ml-auto">
            Show me
          </TourTrigger>
        </div>

        <p className="p-4 text-sm text-muted-foreground">Hi Ana, the report is ready.</p>
      </div>

      <Tour id="compact">
        <TourOverlay />

        {ACTIONS.map(({ id, name, description }) => (
          <TourStep key={id} target={`#${id}`} placement="bottom">
            <TourContent arrow className="w-72">
              <TourHeader>
                <TourTitle>{name}</TourTitle>
                <TourDescription>{description}</TourDescription>
              </TourHeader>

              <TourFooter>
                <TourDots />
                <TourSkip />
                <TourPrevious icon />
                <TourNext icon />
              </TourFooter>
            </TourContent>
          </TourStep>
        ))}
      </Tour>
    </TourProvider>
  )
}
