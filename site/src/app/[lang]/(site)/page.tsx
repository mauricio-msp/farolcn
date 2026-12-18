import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'

import { Capture } from '@/components/capture'
import { CopyButton } from '@/components/copy-button'
import { HomeTour } from '@/components/home-tour'
import { Link } from '@/components/link'
import { PageTransition } from '@/components/page-transition'
import { buttonVariants } from '@/components/ui/button'
import { exampleNames, examplePage, examples } from '@/lib/examples'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'

const COMMAND = `npx shadcn@latest add ${site.url}/r/tour.json`

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternatesOf('/', await getLocale()) }
}

export default async function HomePage() {
  const t = await getTranslate()

  return (
    <PageTransition>
      <main id="content" tabIndex={-1} className="mx-auto max-w-[88rem] px-4 outline-none sm:px-8">
        <div className="flex flex-col items-center py-16 text-center sm:py-24">
          <Link
            href="/docs/basics/agent-skill"
            className="inline-flex items-center gap-1 rounded-full border border-farol px-3 py-1 text-xs font-medium underline-offset-4 hover:underline"
          >
            {t('Agent skill for farolcn')}
            <ChevronRight aria-hidden className="size-3" />
          </Link>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {t('Guided tours, made your own')}
          </h1>

          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-balance text-muted-foreground">
            {t(
              'Tour components for React that live in your project. The same engine runs in vanilla JS.',
            )}
          </p>

          <div
            data-tour="install"
            className="mt-8 flex max-w-full flex-wrap items-center justify-center gap-3"
          >
            <div className="flex min-h-10 max-w-full items-center gap-2 rounded-lg border bg-muted/50 py-1 pr-1.5 pl-4">
              <code className="min-w-0 text-left font-mono text-[0.8125rem] break-words">
                {COMMAND}
              </code>

              <CopyButton text={COMMAND} label={t('Copy install command')} />
            </div>

            <Link href="/docs/basics/installation" className={cn(buttonVariants(), 'h-10 px-5')}>
              {t('Get Started')}
            </Link>

            <HomeTour />
          </div>
        </div>

        <ul data-tour="examples" className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {exampleNames.slice(0, 6).map((name) => (
            <li key={name}>
              <Link href={examplePage(name)} className="group block">
                <Capture
                  name={name}
                  alt=""
                  className="aspect-[3/2] w-full rounded-xl border object-cover"
                />

                <span className="mt-2 block text-sm font-medium underline-offset-4 group-hover:underline">
                  {t(examples[name].title)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </PageTransition>
  )
}
