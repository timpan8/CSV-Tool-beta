import type { ComponentChildren } from 'preact'
import { t } from '../sprak.js'

/**
 * Lådan: en panel som i ett smalt fönster skjuts in över rutnätet.
 *
 * I ett brett fönster är den ingenting alls — barnet ritas som det är, i sin
 * vanliga spalt. I ett smalt fönster får barnet en behållare som stilmallen
 * lägger över rutnätet, och ett kryss när panelen inte har någon egen väg
 * att stängas på. Samma komponent på båda sidor, så att kolumnpanelen och
 * inspektören inte kan få olika regler.
 */
export function Lada({
  smal,
  sida,
  etikett,
  onStang,
  children,
}: {
  smal: boolean
  sida: 'vanster' | 'hoger'
  /** Lådans tillgängliga namn. */
  etikett: string
  /** Saknas den har panelen en egen fot som stänger, och lådan ritar inget kryss. */
  onStang?: () => void
  children: ComponentChildren
}) {
  if (!smal) return <>{children}</>
  return (
    <aside class={`lada lada--${sida}${onStang ? ' lada--stangbar' : ''}`} aria-label={etikett}>
      {onStang && (
        <button
          type="button"
          class="lada__stang"
          aria-label={t('Stäng panelen')}
          title={t('Stäng panelen')}
          onClick={onStang}
        >
          ✕
        </button>
      )}
      {children}
    </aside>
  )
}
