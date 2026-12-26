import { useState } from 'preact/hooks'
import { t } from '../sprak.js'

export interface Snabbpost {
  id: string
  namn: string
  /** Går att slå på i den här filen: alla kolumner finns. */
  kan: boolean
  /** Är det som gäller just nu. */
  aktiv: boolean
}

/**
 * Snabbsorteringar och snabbfilter ur Minnet, i Sortera- och Filter-panelen.
 *
 * Ett klick slår på, ett klick till slår av; sparas gör det man byggt i
 * panelen, under ett namn. Att lägga till sker bara här, aldrig i
 * Minnet-panelen, som bara visar och tar bort (Tim, 2026-12-27).
 */
export function Snabbval(props: {
  poster: Snabbpost[]
  onAnvand: (id: string) => void
  /** `null` när det inte finns något att spara. */
  onSpara: ((namn: string) => void) | null
  sparaEtikett: string
  ledtext: string
}) {
  const [namnger, setNamnger] = useState(false)
  const [namn, setNamn] = useState('')
  if (props.poster.length === 0 && props.onSpara === null) return null
  const spara = () => {
    props.onSpara?.(namn)
    setNamn('')
    setNamnger(false)
  }
  return (
    <div class="falt snabbval">
      <span class="falt__etikett">{t('Ur Minnet')}</span>
      {props.poster.length > 0 && (
        <div class="snabbval__lista">
          {props.poster.map((p) => (
            <button
              key={p.id}
              class={`snabbval__knapp${p.aktiv ? ' snabbval__knapp--pa' : ''}`}
              disabled={!p.kan}
              title={p.kan ? (p.aktiv ? t('Slå av') : t('Slå på')) : t('Någon av kolumnerna finns inte i den här filen.')}
              aria-pressed={p.aktiv}
              onClick={() => props.onAnvand(p.id)}
            >
              {p.namn}
            </button>
          ))}
        </div>
      )}
      {props.onSpara !== null &&
        (namnger ? (
          <div class="snabbval__spara">
            <input
              autoFocus
              placeholder={props.ledtext}
              aria-label={props.ledtext}
              value={namn}
              onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') spara()
                if (e.key === 'Escape') setNamnger(false)
              }}
            />
            <button class="knapp knapp--liten" onClick={() => setNamnger(false)}>
              {t('Avbryt')}
            </button>
            <button class="knapp knapp--liten knapp--primar" onClick={spara}>
              {t('Spara')}
            </button>
          </div>
        ) : (
          <button class="lank" onClick={() => setNamnger(true)}>
            {props.sparaEtikett}
          </button>
        ))}
      <p class="falt__hjalp">{t('Sparas i det aktiva minnet, med kolumnernas namn, och går att slå på i nästa fil med samma kolumner. Tas bort i Minnet.')}</p>
    </div>
  )
}
