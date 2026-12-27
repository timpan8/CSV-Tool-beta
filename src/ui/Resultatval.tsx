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
      <div class="resultatval__kort" role="radiogroup" aria-label={t('Resultatet')}>
        <button class={`resultatval__alternativ${props.nyFil ? ' resultatval__alternativ--valt' : ''}`} role="radio" aria-checked={props.nyFil} onClick={() => props.onVal(true)}>
          <span class="resultatval__prick" aria-hidden="true" />
          <span class="resultatval__ord">
            <b>{t('Ny fil')}</b>
            <span>{t('Filerna rörs inte')}</span>
          </span>
        </button>
        <button class={`resultatval__alternativ${props.nyFil ? '' : ' resultatval__alternativ--valt'}`} role="radio" aria-checked={!props.nyFil} onClick={() => props.onVal(false)}>
          <span class="resultatval__prick" aria-hidden="true" />
          <span class="resultatval__ord">
            <b>{props.samma}</b>
            <span>{t('Skrivs in i filen, går att ångra')}</span>
          </span>
        </button>
      </div>
      <span class="resultatval__text">{props.text}</span>
    </div>
  )
}
