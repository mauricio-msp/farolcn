import { TriangleAlert } from 'lucide-react'
import type { MDXComponents } from 'mdx/types'
import type { ComponentProps, ReactNode } from 'react'

import { ApiTable } from '@/components/api-table'
import { CodeFrame, Pre } from '@/components/code'
import { Example } from '@/components/example'
import { Install, InstallVanilla, RegistryAdd } from '@/components/install'
import { Link } from '@/components/link'
import { ScrollRegion } from '@/components/scroll-region'
import { SourceFile } from '@/components/source-file'
import { VanillaPreview } from '@/components/vanilla-preview'
import { getTranslate } from '@/lib/i18n/server'

function Heading({ as: Tag, id, children, ...props }: ComponentProps<'h2'> & { as: 'h2' | 'h3' }) {
  return (
    <Tag id={id} {...props}>
      <a href={`#${id}`} className="no-underline hover:underline">
        {children}
      </a>
    </Tag>
  )
}

function Warning({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="my-6 flex gap-3 rounded-lg border bg-secondary p-4 text-secondary-foreground [&_p]:my-0"
    >
      <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0" />
      <div className="min-w-0 space-y-2">{children}</div>
    </div>
  )
}

export const mdxComponents: MDXComponents = {
  a: ({ href = '', ...props }: ComponentProps<'a'>) => {
    if (/\.(js|md)$/.test(href)) return <a href={href} download {...props} />

    if (!href.startsWith('/') || href.endsWith('.txt')) return <a href={href} {...props} />

    return <Link href={href} {...props} />
  },
  h2: (props) => <Heading as="h2" {...props} />,
  h3: (props) => <Heading as="h3" {...props} />,
  pre: ({ title, icon: _icon, ...props }: ComponentProps<'pre'> & { icon?: string }) => (
    <CodeFrame title={title} className="my-6">
      <Pre {...props} />
    </CodeFrame>
  ),
  table: async (props) => {
    const t = await getTranslate()

    return (
      <ScrollRegion label={t('Table')}>
        <table {...props} />
      </ScrollRegion>
    )
  },
  ApiTable,
  Example,
  Install,
  InstallVanilla,
  RegistryAdd,
  SourceFile,
  VanillaPreview,
  Warning,
}
