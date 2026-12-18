import { execFileSync, spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'

import { chromium } from '@playwright/test'

import { exampleNames } from '../src/lib/examples.ts'
import { site } from '../src/lib/site.ts'

const FIRST_APP_PORT = 4874
const REGISTRY_PORT = 4873
const registryUrl = `http://localhost:${REGISTRY_PORT}`
const root = join(process.env.INSTALL_DIR ?? tmpdir(), `${site.name}-install`)
const only = process.argv[2] ?? ''

const frameworks = {
  next: {
    create: (name: string, base: string) => [
      `pnpm dlx create-next-app@latest ${name} --ts --tailwind --app --no-src-dir --no-linter --use-pnpm --import-alias "@/*" --disable-git --yes`,
      `pnpm dlx shadcn@latest init --base ${base} --defaults --yes --cwd ${name}`,
    ],
    page: 'app/page.tsx',
    checks: ['pnpm build'],
    serve: ['node_modules/next/dist/bin/next', 'start', '--port'],
  },
  vite: {
    create: (name: string, base: string) => [
      `pnpm dlx shadcn@latest init --template vite --base ${base} --preset nova --name ${name} --no-monorepo --yes`,
    ],
    page: 'src/App.tsx',
    checks: ['pnpm lint', 'pnpm build'],
    serve: ['node_modules/vite/bin/vite.js', 'preview', '--strictPort', '--port'],
  },
}

type Framework = keyof typeof frameworks

const targets = (Object.keys(frameworks) as Framework[])
  .flatMap((framework) => ['base', 'radix'].map((base) => ({ framework, base })))
  .filter(({ framework, base }) => `${framework}-${base}`.includes(only))

const server = createServer((request, response) => {
  const file = join('public', new URL(request.url!, registryUrl).pathname)

  if (!existsSync(file)) {
    response.writeHead(404).end()

    return
  }

  createReadStream(file).pipe(response)
}).listen(REGISTRY_PORT)

const buildRegistry = (url: string) =>
  execFileSync(process.execPath, ['scripts/registry.mts'], {
    stdio: 'inherit',
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: url },
  })

const run = (command: string, cwd: string) =>
  new Promise<void>((resolve, reject) => {
    console.log(`> ${command}`)

    const child = spawn(command, {
      cwd,
      shell: true,
      stdio: 'inherit',
      env: { ...process.env, CI: '1' },
    })

    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(command))))
  })

const page = `import TourDialog from '@/components/tour-dialog'

export default function Page() {
  return <TourDialog />
}
`

async function check({ framework, base }: (typeof targets)[number], port: number) {
  const name = `${framework}-${base}`
  const cwd = join(root, name)
  const { create, page: pagePath, checks, serve } = frameworks[framework]
  const address = `http://localhost:${port}`

  rmSync(cwd, { recursive: true, force: true, maxRetries: 5 })
  mkdirSync(root, { recursive: true })

  for (const command of create(name, base)) await run(command, root)

  await run(
    `pnpm dlx shadcn@latest registry add ${site.namespace}=${registryUrl}/r/{name}.json`,
    cwd,
  )

  const names = exampleNames.map((example) => `${site.namespace}/tour-${example}`)

  await run(`pnpm dlx shadcn@latest add ${names.join(' ')} --yes`, cwd)
  writeFileSync(join(cwd, pagePath), page)

  for (const command of checks) await run(command, cwd)

  const app = spawn(process.execPath, [...serve, `${port}`], { cwd, stdio: 'inherit' })

  const browser = await chromium.launch()

  try {
    while (!(await fetch(address).catch(() => null))) {
      if (app.exitCode !== null) throw new Error(`${name} did not start`)

      await setTimeout(200)
    }

    const tab = await browser.newPage()
    const errors: string[] = []

    tab.on('pageerror', ({ message }) => errors.push(message))
    await tab.goto(address)
    await tab.getByRole('button', { name: 'Take the tour' }).click()
    await tab.getByRole('button', { name: 'Next' }).click()
    await tab.getByRole('heading', { name: 'Type an email' }).waitFor()
    await tab.screenshot({ path: join(root, `${name}.png`) })
    await tab.getByRole('button', { name: 'Finish' }).click()
    await tab.locator('#email').waitFor({ state: 'detached' })

    if (errors.length) throw new Error(errors.join('\n'))

    console.log(`OK: the tour runs in a clean project: ${name}.`)
  } finally {
    await browser.close()
    app.kill()
  }
}

try {
  buildRegistry(registryUrl)

  const results = await Promise.allSettled(
    targets.map((target, index) => check(target, FIRST_APP_PORT + index)),
  )

  for (const result of results) {
    if (result.status === 'fulfilled') continue

    console.error(result.reason)
    process.exitCode = 1
  }
} finally {
  buildRegistry(site.url)
  server.close()
}
