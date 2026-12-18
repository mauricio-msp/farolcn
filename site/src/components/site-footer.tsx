import { HomeLink } from '@/components/home-link'
import { Link } from '@/components/link'
import { MspBadge } from '@/components/msp-badge'
import { getTranslate } from '@/lib/i18n/server'
import { site } from '@/lib/site'

const GROUPS = [
  {
    title: 'Product',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Components', href: '/docs/components/tour' },
      { label: 'Examples', href: '/examples' },
    ],
  },
  {
    title: 'Use it with',
    links: [
      { label: 'React', href: '/docs/basics/installation' },
      { label: 'Vanilla JS', href: '/docs/basics/vanilla' },
      { label: 'Other frameworks', href: '/docs/guides/other-frameworks' },
      { label: 'Coding agents', href: '/docs/basics/agent-skill' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { label: 'Dialogs', href: '/docs/guides/dialogs' },
      { label: 'First visit', href: '/docs/guides/first-visit' },
      { label: 'Styling', href: '/docs/guides/styling' },
      { label: 'Accessibility', href: '/docs/guides/accessibility' },
    ],
  },
]

export async function SiteFooter() {
  const t = await getTranslate()

  return (
    <footer className="mt-24 border-t bg-muted/30">
      <div className="mx-auto max-w-352 px-4 py-12 sm:px-8 md:py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-full lg:col-span-2">
            <HomeLink />

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t(site.description)}
            </p>
          </div>

          {GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={t(title)}>
              <h2 className="flex h-7 items-center text-sm font-semibold">{t(title)}</h2>

              <ul className="mt-3 space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {t(label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">MIT © 2026 {site.name}</p>

          <MspBadge />
        </div>
      </div>
    </footer>
  )
}
