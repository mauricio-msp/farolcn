import { exampleNames } from '@/lib/examples'

const viewPaths = new Set<string>(exampleNames)

export function isKnownPath(path: string, isDoc: (slugs: string[]) => boolean) {
  const [section, ...rest] = path.split('/').filter(Boolean)
  const name = rest.join('/')

  switch (section) {
    case undefined:
      return true
    case 'docs':
      return isDoc(rest)
    case 'examples':
      return !name
    case 'view':
      return viewPaths.has(name)
    default:
      return false
  }
}
