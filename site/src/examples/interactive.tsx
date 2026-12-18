'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourProvider,
  TourStep,
  TourTitle,
  TourTrigger,
} from '@/components/ui/tour'
import { useTour } from '@/hooks/use-tour'

function Tasks() {
  const { isOpen, index, next } = useTour('interactive')
  const [tasks, setTasks] = useState(['Write the brief'])

  const addTask = () => {
    setTasks([...tasks, `Task ${tasks.length + 1}`])

    if (isOpen && index === 0) void next()
  }

  return (
    <div className="w-full max-w-md space-y-4 rounded-xl border bg-background p-5">
      <div className="flex items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">Tasks</h2>

        <TourTrigger tour="interactive" variant="outline">
          Teach me
        </TourTrigger>

        <Button id="add-task" onClick={addTask}>
          Add task
        </Button>
      </div>

      <ul id="tasks" className="divide-y rounded-lg border text-sm">
        {tasks.map((task) => (
          <li key={task} className="px-3 py-2.5">
            {task}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function TourInteractive() {
  return (
    <TourProvider>
      <Tasks />

      <Tour id="interactive">
        <TourOverlay />

        <TourStep target="#add-task" interactive>
          <TourContent>
            <TourHeader>
              <TourTitle>Your turn</TourTitle>
              <TourDescription>Use the real button to continue.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourNext variant="ghost">Do it later</TourNext>
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target="#tasks">
          <TourContent>
            <TourHeader>
              <TourTitle>Your tasks live here</TourTitle>
              <TourDescription>New ones go to the end of the list.</TourDescription>
            </TourHeader>

            <TourFooter>
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>
      </Tour>
    </TourProvider>
  )
}
