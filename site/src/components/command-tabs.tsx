'use client'

import { CopyButton } from '@/components/copy-button'
import { useTranslate } from '@/components/locale-provider'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  installers,
  packageManagers,
  runners,
  setPackageManager,
  usePackageManager,
  type PackageManager,
} from '@/lib/package-manager'

interface CommandTabsProps {
  args?: string
  add?: string
  label: string
}

export function CommandTabs({ args, add, label }: CommandTabsProps) {
  const t = useTranslate()
  const manager = usePackageManager()

  const commandOf = (id: PackageManager) =>
    add ? `${installers[id]} ${add}` : `${runners[id]} shadcn@latest ${args}`

  return (
    <Tabs
      value={manager}
      onValueChange={(value) => setPackageManager(String(value))}
      className="my-4 gap-0 rounded-xl border bg-muted/60 p-1"
    >
      <div className="flex items-center justify-between pr-1 pb-1">
        <TabsList aria-label={t('Package manager')} className="bg-transparent">
          {packageManagers.map((id) => (
            <TabsTrigger key={id} value={id} className="px-2.5 font-mono text-xs">
              {id}
            </TabsTrigger>
          ))}
        </TabsList>

        <CopyButton text={commandOf(manager)} label={label} />
      </div>

      {packageManagers.map((id) => (
        <TabsContent key={id} value={id} className="min-w-0 rounded-lg border bg-background">
          <ScrollArea>
            <code className="block w-max px-4 py-3 font-mono text-[0.8125rem] whitespace-nowrap">
              {commandOf(id)}
            </code>

            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </TabsContent>
      ))}
    </Tabs>
  )
}
