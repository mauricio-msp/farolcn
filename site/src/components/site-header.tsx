import { GitHubLink } from '@/components/github-link'
import { HomeLink } from '@/components/home-link'
import { LanguageSwitch } from '@/components/language-switch'
import { Link } from '@/components/link'
import { MobileNav } from '@/components/mobile-nav'
import { Search } from '@/components/search'
import { ThemeToggle } from '@/components/theme-toggle'
import { getLocale, getTranslate } from '@/lib/i18n/server'
import { mainNav } from '@/lib/nav'
import { docsNav, searchGroups } from '@/lib/source'

export async function SiteHeader() {
  const locale = await getLocale()
  const t = await getTranslate()

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md [view-transition-name:site-header]">
      <div className="mx-auto flex min-h-14 max-w-[88rem] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 sm:px-8">
        <HomeLink />

        <nav aria-label={t('Main')} className="hidden md:flex">
          {mainNav.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(label)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Search groups={searchGroups(locale, t)} />
          <GitHubLink className="hidden sm:inline-flex" />
          <LanguageSwitch className="hidden px-2 sm:inline-flex" />
          <ThemeToggle />
          <MobileNav groups={docsNav(locale)} github={<GitHubLink />} />
        </div>
      </div>
    </header>
  )
}
