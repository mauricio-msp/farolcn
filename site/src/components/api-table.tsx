import { ScrollRegion } from '@/components/scroll-region'
import { api, type ApiEntry, type ApiName } from '@/lib/api'
import { getTranslate } from '@/lib/i18n/server'

export async function ApiTable({ of }: { of: ApiName }) {
  const t = await getTranslate()

  return (
    <ScrollRegion label={t('Table')}>
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b bg-muted">
          <tr>
            {['Name', 'Type', 'Default', 'Description'].map((title) => (
              <th key={title} scope="col" className="px-3 py-2 font-semibold">
                {t(title)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y align-top">
          {(api[of] as ApiEntry[]).map(({ name, type, initial, description }) => (
            <tr key={name}>
              <th scope="row" className="max-w-52 min-w-32 px-3 py-2 font-mono font-semibold">
                {name}
              </th>

              <td className="max-w-64 px-3 py-2 font-mono break-words">{type}</td>
              <td className="max-w-40 px-3 py-2 font-mono break-words">{initial}</td>
              <td className="px-3 py-2">{t(description)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  )
}
