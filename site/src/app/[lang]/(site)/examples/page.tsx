import type { Metadata } from 'next'

import { Example } from '@/components/example'
import { Link } from '@/components/link'
import { PageTransition } from '@/components/page-transition'
import { exampleNames, examplePage, examples } from '@/lib/examples'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()

  return {
    title: t('Examples'),
    description: t('Tours to try, install and change.'),
    alternates: alternatesOf('/examples', await getLocale()),
  }
}

export default async function ExamplesPage() {
  const t = await getTranslate()

  return (
    <PageTransition>
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-[88rem] px-4 pt-10 outline-none sm:px-8"
      >
        <h1 className="text-4xl font-semibold tracking-tight">{t('Examples')}</h1>

        <p className="mt-3 max-w-[65ch] text-lg text-muted-foreground">
          {t('Tours to try, install and change.')}
        </p>

        <Link
          href="/docs/guides/full-page"
          className="mt-3 inline-block font-medium text-link underline underline-offset-4"
        >
          {t('See a tour of a whole page')}
        </Link>

        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-12 lg:grid-cols-2">
          {exampleNames.map((name) => (
            <li key={name}>
              <h2 className="text-xl font-semibold">
                <Link href={examplePage(name)} className="underline-offset-4 hover:underline">
                  {t(examples[name].title)}
                </Link>
              </h2>

              <Example name={name} />
            </li>
          ))}
        </ul>
      </main>
    </PageTransition>
  )
}
