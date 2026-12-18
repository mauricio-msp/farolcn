import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const readSource = (path: string) =>
  readFile(join(/* turbopackIgnore: true */ process.cwd(), path), 'utf8')
