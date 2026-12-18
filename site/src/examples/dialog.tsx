'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

export default function TourDialog() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <TourProvider>
      <div className="flex gap-2">
        <Button id="invite" onClick={() => setIsOpen(true)}>
          Invite people
        </Button>

        <TourTrigger tour="dialog" variant="outline">
          Take the tour
        </TourTrigger>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>Invite people</DialogTitle>
          <DialogDescription>They get a link by email.</DialogDescription>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" />
          </div>
        </DialogContent>
      </Dialog>

      <Tour id="dialog">
        <TourOverlay />

        <TourStep target="#invite">
          <TourContent>
            <TourTitle>Work together</TourTitle>

            <TourFooter>
              <TourProgress />
              <TourSkip />
              <TourNext />
            </TourFooter>
          </TourContent>
        </TourStep>

        <TourStep target="#email" before={() => setIsOpen(true)} after={() => setIsOpen(false)}>
          <TourContent>
            <TourHeader>
              <TourTitle>Type an email</TourTitle>
              <TourDescription>The step opened this dialog, and closes it after.</TourDescription>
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
