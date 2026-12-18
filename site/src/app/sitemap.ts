import type { MetadataRoute } from 'next'

import { DEFAULT_LOCALE, locales, localize } from '@/lib/i18n/config'
import { site } from '@/lib/site'
import { source } from '@/lib/source'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/examples', ...source.getPages(DEFAULT_LOCALE).map(({ url }) => url)]

  return locales.flatMap((locale) =>
    paths.map((path) => ({ url: new URL(localize(path, locale), site.url).toString() })),
  )
}
