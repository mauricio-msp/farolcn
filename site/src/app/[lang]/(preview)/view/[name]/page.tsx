import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ExampleView } from '@/components/example-view'
import { exampleNames, examples, findExample } from '@/lib/examples'
import { getTranslate } from '@/lib/i18n/server'

export const generateStaticParams = () => exampleNames.map((name) => ({ name }))

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/view/[name]'>): Promise<Metadata> {
  const name = findExample((await params).name)
  const t = await getTranslate()

  return { title: name && t(examples[name].title), robots: { index: false } }
}

export default async function ViewPage({ params }: PageProps<'/[lang]/view/[name]'>) {
  const name = findExample((await params).name)

  if (!name) notFound()

  const t = await getTranslate()

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-4">
      <h1 className="sr-only">{t(examples[name].title)}</h1>

      <ExampleView name={name} />
    </main>
  )
}
