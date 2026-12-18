import { getTranslate } from '@/lib/i18n/server'

export async function VanillaPreview() {
  const t = await getTranslate()

  return (
    <iframe
      src="/vanilla/index.html"
      title={t('{title} preview', { title: 'Vanilla JS' })}
      loading="lazy"
      className="my-6 block h-96 w-full rounded-xl border bg-white"
    />
  )
}
