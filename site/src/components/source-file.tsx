import { cacheLife } from 'next/cache'

import { Code } from '@/components/code'
import { readSource } from '@/lib/read-source'

const FILES = {
  'components/ui/tour.tsx': 'src/components/ui/tour.tsx',
  'hooks/use-tour.ts': 'src/hooks/use-tour.ts',
  'lib/tour.ts': '../packages/farolcn/src/core.ts',
  'components/home-tour.tsx': 'src/components/home-tour.tsx',
  'SKILL.md': 'public/skill/SKILL.md',
  'index.html': 'public/vanilla/index.html',
}

export async function SourceFile({ name }: { name: keyof typeof FILES }) {
  'use cache'

  cacheLife('max')

  const code = await readSource(FILES[name])

  return <Code code={code} lang={name.split('.').at(-1)} title={name} className="my-6" />
}
