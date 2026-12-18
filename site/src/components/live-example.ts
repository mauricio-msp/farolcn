import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

import type { ExampleName } from '@/lib/examples'

export const liveExamples: Record<ExampleName, LazyExoticComponent<ComponentType>> = {
  basic: lazy(() => import('@/examples/basic')),
  welcome: lazy(() => import('@/examples/welcome')),
  snippets: lazy(() => import('@/examples/snippets')),
  compact: lazy(() => import('@/examples/compact')),
  dialog: lazy(() => import('@/examples/dialog')),
  'from-data': lazy(() => import('@/examples/from-data')),
  styled: lazy(() => import('@/examples/styled')),
  interactive: lazy(() => import('@/examples/interactive')),
  waiting: lazy(() => import('@/examples/waiting')),
}
