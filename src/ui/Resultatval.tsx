import { Val } from './parts.js'
import { t } from './sprak.js'

/**
 * Vart resultatet av ett flerfilsjobb tar vägen: en ny fil, eller in i den
 * fil man utgick från.
 *
 * Samma ruta i Hämta kolumner, Jämför, Lägg ihop rader och Fyll mall, på
 * samma plats i foten, så att man aldrig behöver undra om originalet rörs.
 * *Ny fil* är förvalet överallt: det går inte att råka skriva i en källfil.
 */
export function Resultatval(props: {
  nyFil: boolean
  onVal: (nyFil: boolean) => void
  /** Etiketten på det andra valet, t.ex. ”I 03-ad-export.csv”. */
  samma: string
  /** En rad om vad som händer med det valda alternativet. */
  text: string
}) {
  return (
    <div class="resultatval">
      <span class="resultatval__etikett">{t('Resultatet')}</span>
      <Val
        etikett={t('Resultatet')}
        varden={[
          { varde: 'ny', etikett: t('Ny fil') },
          { varde: 'samma', etikett: props.samma },
        ]}
        valt={props.nyFil ? 'ny' : 'samma'}
        onValj={(v) => props.onVal(v === 'ny')}
      />
      <span class="resultatval__text">{props.text}</span>
    </div>
  )
}
