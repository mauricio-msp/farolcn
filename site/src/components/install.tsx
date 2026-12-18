import { CommandTabs } from '@/components/command-tabs'
import { getTranslate } from '@/lib/i18n/server'
import { site } from '@/lib/site'

export async function Install() {
  const t = await getTranslate()

  return <CommandTabs args={`add ${site.namespace}/tour`} label={t('Copy install command')} />
}

export async function InstallVanilla() {
  const t = await getTranslate()

  return <CommandTabs add="farolcn" label={t('Copy install command')} />
}

export async function RegistryAdd() {
  const t = await getTranslate()

  return (
    <CommandTabs
      args={`registry add "${site.namespace}=${site.url}/r/{name}.json"`}
      label={t('Copy registry command')}
    />
  )
}
