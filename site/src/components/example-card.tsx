'use client'

import { useId, useState, type ReactNode } from 'react'

import { CopyButton } from '@/components/copy-button'
import { useLocale, useTranslate } from '@/components/locale-provider'
import { Button } from '@/components/ui/button'
import { examples, type ExampleName } from '@/lib/examples'
import { localize } from '@/lib/i18n/config'

export function ExampleCard({ name, code }: { name: ExampleName; code: ReactNode }) {
  const t = useTranslate()
  const locale = useLocale()
  const codeId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <div data-example={name} className="overflow-hidden rounded-xl border">
      <iframe
        src={localize(`/view/${name}`, locale)}
        title={t('{title} preview', { title: t(examples[name].title) })}
        loading="lazy"
        className="block h-[28rem] w-full bg-muted"
      />

      <div
        data-code
        data-expanded={expanded}
        className="group/code relative border-t bg-code text-sm"
      >
        <CopyButton label={t('Copy code')} className="absolute top-2 right-2 z-10 bg-code" />

        <div
          id={codeId}
          inert={!expanded}
          className="line-numbers max-h-28 overflow-hidden transition-[max-height] duration-300 ease-out group-data-[expanded=true]/code:max-h-[28rem] motion-reduce:transition-none"
        >
          {code}
        </div>

        <div className="flex justify-center group-data-[expanded=false]/code:absolute group-data-[expanded=false]/code:inset-x-0 group-data-[expanded=false]/code:bottom-0 group-data-[expanded=false]/code:bg-linear-to-t group-data-[expanded=false]/code:from-code group-data-[expanded=false]/code:from-30% group-data-[expanded=false]/code:pt-10 group-data-[expanded=false]/code:pb-3 group-data-[expanded=true]/code:border-t group-data-[expanded=true]/code:py-2">
          <Button
            variant="outline"
            aria-expanded={expanded}
            aria-controls={codeId}
            onClick={() => setExpanded(!expanded)}
            className="shadow-xs dark:bg-background"
          >
            {expanded ? t('Hide code') : t('Show code')}
          </Button>
        </div>
      </div>
    </div>
  )
}
