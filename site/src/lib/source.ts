import { loader } from 'fumadocs-core/source'
import { defineDocs } from 'fumadocs-mdx/macro'

import { exampleNames, examplePage, examples } from '@/lib/examples'
import { DEFAULT_LOCALE, locales, localize, type Locale } from '@/lib/i18n/config'
import type { Translate } from '@/lib/i18n/translate'

const docs = defineDocs({
  dir: 'src/content/docs',
})

export const source = loader({
  baseUrl: '/docs',
  i18n: {
    languages: [...locales],
    defaultLanguage: DEFAULT_LOCALE,
    hideLocale: 'default-locale',
  },
  source: docs.toFumadocsSource(),
})

export interface NavGroup {
  title: string
  pages: { title: string; url: string }[]
}

export const docsNav = (locale: Locale): NavGroup[] =>
  source.getPageTree(locale).children.flatMap((node) =>
    node.type === 'folder'
      ? [
          {
            title: String(node.name),
            pages: node.children.flatMap((child) =>
              child.type === 'page' ? [{ title: String(child.name), url: child.url }] : [],
            ),
          },
        ]
      : [],
  )

export interface SearchGroup {
  id: string
  title: string
  items: { title: string; url: string; description: string }[]
}

export function searchGroups(locale: Locale, t: Translate): SearchGroup[] {
  const descriptions = new Map(
    source.getPages(locale).map(({ url, data }) => [url, data.description]),
  )

  return [
    ...docsNav(locale).map(({ title, pages }) => ({
      id: pages.at(-1)!.url.split('/').at(-2)!,
      title,
      items: pages.map((page) => ({ ...page, description: descriptions.get(page.url) ?? '' })),
    })),
    {
      id: 'examples',
      title: t('Examples'),
      items: exampleNames.map((name) => ({
        title: t(examples[name].title),
        url: localize(examplePage(name), locale),
        description: t('Example'),
      })),
    },
  ]
}
