import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { exampleNames, examples } from '../src/lib/examples.ts'
import { site } from '../src/lib/site.ts'

const STAGE = '.registry'
const OUTPUT = 'public/r'
const UI = '@/components/ui/'

const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))

const stage = (path: string, content: string) => {
  const target = join(STAGE, path)

  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content)
}

const uiOf = (code: string) =>
  [...code.matchAll(/from '([^']+)'/g)]
    .map(([, specifier]) => specifier!)
    .filter((specifier) => specifier.startsWith(UI))
    .map((specifier) => specifier.slice(UI.length))

rmSync(STAGE, { recursive: true, force: true })
rmSync(OUTPUT, { recursive: true, force: true })

const parts = [
  { source: 'src/components/ui/tour.tsx', path: 'ui/tour.tsx', type: 'registry:ui' },
  { source: 'src/hooks/use-tour.ts', path: 'hooks/use-tour.ts', type: 'registry:hook' },
  { source: '../packages/farolcn/src/core.ts', path: 'lib/tour.ts', type: 'registry:lib' },
]

for (const { source, path } of parts) stage(path, readFileSync(source, 'utf8'))

const tour = {
  name: 'tour',
  type: 'registry:ui',
  title: 'Tour',
  description: 'Guided tours: provider, steps, card, overlay, controls and the useTour hook.',
  dependencies: [`lucide-react@${dependencies['lucide-react']}`],
  registryDependencies: ['button'],
  files: parts.map(({ path, type }) => ({ path, type })),
}

const items = exampleNames.map((name) => {
  const code = readFileSync(`src/examples/${name}.tsx`, 'utf8')
  const path = `components/tour-${name}.tsx`

  stage(path, code.replaceAll('"/media/', `"${site.url}/media/`))

  return {
    name: `tour-${name}`,
    type: 'registry:component',
    title: examples[name].title,
    description: `Example of a tour: ${examples[name].title.toLowerCase()}.`,
    registryDependencies: uiOf(code).map((item) =>
      item === 'tour' ? `${site.url}/r/tour.json` : item,
    ),
    files: [{ path, type: 'registry:component' }],
  }
})

const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: site.name,
  homepage: site.url,
  items: [tour, ...items],
}

stage('registry.json', JSON.stringify(registry, null, 2))

execFileSync(
  process.execPath,
  [
    'node_modules/shadcn/dist/index.js',
    'build',
    'registry.json',
    '--cwd',
    STAGE,
    '--output',
    `../${OUTPUT}`,
  ],
  { stdio: 'inherit' },
)

mkdirSync('public/skill', { recursive: true })

writeFileSync(
  'public/skill/SKILL.md',
  readFileSync('skills/farolcn/SKILL.md', 'utf8').replaceAll('__SITE_URL__', site.url),
)

cpSync('../packages/farolcn/dist/farolcn.iife.js', 'public/vanilla/tour.js')
