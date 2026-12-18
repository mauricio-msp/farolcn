import { cacheLife } from 'next/cache'

import { CodeContent } from '@/components/code'
import { CommandTabs } from '@/components/command-tabs'
import { ExampleCard } from '@/components/example-card'
import type { ExampleName } from '@/lib/examples'
import { getTranslate } from '@/lib/i18n/server'
import { readSource } from '@/lib/read-source'
import { site } from '@/lib/site'

export async function Example({ name }: { name: ExampleName }) {
  'use cache'

  cacheLife('max')

  const t = await getTranslate()
  const code = await readSource(`src/examples/${name}.tsx`)

  return (
    <div id={`example-${name}`} className="my-6 scroll-mt-20">
      <ExampleCard name={name} code={<CodeContent code={code} />} />

      <CommandTabs args={`add ${site.namespace}/tour-${name}`} label={t('Copy install command')} />
    </div>
  )
}
