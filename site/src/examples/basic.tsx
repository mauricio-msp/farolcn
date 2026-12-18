'use client'

import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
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

const PROJECTS = ['Website', 'Mobile app', 'Brand book']

export default function TourBasic() {
  const listRef = useRef<HTMLUListElement>(null)

  return (
    <TourProvider>
      <div className="w-full max-w-lg space-y-4 rounded-xl border bg-background p-5">
        <div className="flex items-center gap-2">
          <h2 className="mr-auto text-lg font-semibold">Projects</h2>

          <TourTrigger tour="basic" variant="outline">
            Take the tour
          </TourTrigger>

          <Button id="new-project">New</Button>
        </div>

        <Input data-tour="search" aria-label="Search projects" placeholder="Search projects" />

        <ul ref={listRef} className="divide-y rounded-lg border text-sm">
          {PROJECTS.map((name) => (
            <li key={name} className="px-3 py-2.5">
              {name}
            </li>
          ))}
        </ul>
      </div>

      <Tour id="basic">
        <TourOverlay />

        <TourStep target="#new-project">
          <TourContent>
            <TourHeader>
              <TourTitle>Create a project</TourTitle>
              <TourDescription>Everything starts here. This step uses an id.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourProgress />
              <TourSkip />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target="[data-tour=search]">
          <TourContent>
            <TourHeader>
              <TourTitle>Find it later</TourTitle>
              <TourDescription>This one uses a data attribute.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourProgress />
              <TourSkip />
              <TourPrevious />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target={listRef}>
          <TourContent>
            <TourHeader>
              <TourTitle>All in one list</TourTitle>
              <TourDescription>And this one uses a ref.</TourDescription>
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
