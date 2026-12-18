import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { site } from '@/lib/site'
import { docsNav, source } from '@/lib/source'

export function GET() {
  const pages = new Map(source.getPages(DEFAULT_LOCALE).map((page) => [page.url, page]))

  const groups = docsNav(DEFAULT_LOCALE).map(({ title, pages: items }) => {
    const lines = items.map(
      ({ title: name, url }) =>
        `- [${name}](${site.url}${url}): ${pages.get(url)?.data.description}`,
    )

    return `## ${title}\n\n${lines.join('\n')}`
  })

  const text = [
    `# ${site.name}`,
    `> ${site.description}`,
    `React: \`npx shadcn@latest add ${site.url}/r/tour.json\`. Vanilla: \`npm install farolcn\`. Rules for coding agents: ${site.url}/skill/SKILL.md`,
    ...groups,
  ].join('\n\n')

  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
