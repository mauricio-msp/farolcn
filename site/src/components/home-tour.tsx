'use client'

import { Play } from 'lucide-react'

import { useTranslate } from '@/components/locale-provider'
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
import type { TourEndReason } from '@/lib/tour'

const SECTIONS = [
  {
    title: 'Welcome to farolcn',
    description: 'This is a tour of the whole page, made with the same components you can install.',
  },
  {
    target: 'header',
    title: 'Find your way',
    description: 'The documentation, the search, the language and the theme are always up here.',
  },
  {
    target: '[data-tour=install]',
    title: 'Install it',
    description: 'One command puts the components in your project. From there, the code is yours.',
  },
  {
    target: '[data-tour=examples]',
    title: 'See it working',
    description: 'Each picture opens an example you can try, read and install.',
  },
  {
    target: 'footer',
    title: 'Go further',
    description: 'Guides for dialogs, first visits and styling, and the version for vanilla JS.',
  },
]

const backToTop = (reason: TourEndReason) => {
  if (reason !== 'stop') window.scrollTo({ top: 0 })
}

export function HomeTour() {
  const t = useTranslate()

  return (
    <TourProvider>
      <TourTrigger tour="home" variant="outline" className="h-10 px-5">
        <Play aria-hidden className="fill-current" />
        {t('Take the tour')}
      </TourTrigger>

      <Tour id="home" padding={8} radius={12} onEnd={backToTop}>
        <TourOverlay />

        {SECTIONS.map(({ target, title, description }) => (
          <TourStep key={title} target={target}>
            <TourContent arrow>
              <TourHeader>
                <TourTitle>{t(title)}</TourTitle>
                <TourDescription>{t(description)}</TourDescription>
              </TourHeader>

              <TourFooter>
                <TourDots label={(step) => t('Go to step {step}', { step })} />
                <TourSkip>{t('Skip')}</TourSkip>
                <TourPrevious icon>{t('Back')}</TourPrevious>
                <TourNext icon finish={t('Finish')}>
                  {t('Continue')}
                </TourNext>
              </TourFooter>
            </TourContent>
          </TourStep>
        ))}
      </Tour>
    </TourProvider>
  )
}
