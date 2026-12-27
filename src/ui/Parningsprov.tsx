import { getCell } from '../core/frame/column.js'
import { visibleColumns } from '../core/frame/frame.js'
import { TOMT, type Kalla, type Malkolumn } from '../core/ops/stapla.js'
import { t, tf } from './sprak.js'
import type { Aliaskalla } from './Aliaskarta.jsx'

/** Rader per fil i datavyn. */
const RADER = 6

/**
 * Datavyn under Steg för steg: huvudfilens och nästa fils första rader sida
 * vid sida, så att man ser vad som ligger under rubrikerna när man parar.
 * Rubrikerna är knappar: klick på en rubrik i nästa fil väljer brickan,
 * klick på en rubrik i huvudfilen lägger den valda brickan på den raden.
 * Tim (2026-12-27): "bättre översikt på vad som ligger under de olika
 * fälten", och gärna kunna klicka där för att lägga in på en rad.
 */
export function Parningsprov(props: {
  kallor: readonly Aliaskalla[]
  rader: readonly Kalla[]
  kolumner: readonly Malkolumn[]
  huvud: number
  fil: number
  vald: number | null
  onVald: (rad: number | null) => void
  onFlytta: (fran: number, kalla: number, till: number) => void
  /**
   * Kartans plockare: en bestämd målrad. Då lägger klick på en rubrik i
   * filen kolumnen direkt på den raden, och vänstersidan visar bara var
   * raden ligger i jämförelsefilen.
   */
  mal?: number
}) {
  const mal = props.mal
  const malnamn = mal !== undefined ? (props.kolumner[mal]?.namn ?? '') : ''
  const radFor = (kalla: number, colId: string) =>
    props.kolumner.findIndex((k) => {
      const h = k.hamtning[kalla] ?? TOMT
      return h.fran === 'kolumn' && h.colId === colId
    })
  const harFil = (rad: number) => (props.kolumner[rad]?.hamtning[props.fil] ?? TOMT).fran === 'kolumn'
  const tabell = (kalla: number, sida: 'huvud' | 'fil') => {
    const k = props.kallor[kalla]
    const r = props.rader[kalla]
    if (!k || !r) return null
    const kol = visibleColumns(k.frame)
    const antal = Math.min(RADER, r.rader.length)
    return (
      <div class="parningsprov__halva">
        <div class="parningsprov__rubrik">
          {k.frame.name}
          <span class="parningsprov__hjalp">
            {sida === 'fil'
              ? mal !== undefined
                ? tf('Klicka på rubriken som hör hemma på raden {0}.', malnamn)
                : t('Klicka på en rubrik för att välja den, sedan på en rubrik i huvudfilen.')
              : mal !== undefined
                ? tf('Här ligger raden {0} i den här filen.', malnamn)
                : props.vald !== null
                ? t('Klicka på rubriken som hör ihop med den valda.')
                : t('Huvudfilens rader.')}
          </span>
        </div>
        <div class="fortab__omslag">
          <table class="fortab parningsprov__tabell">
            <thead>
              <tr>
                {kol.map((c) => {
                  const rad = radFor(kalla, c.id)
                  const parad = rad >= 0 && (sida === 'fil' ? props.kolumner[rad]!.hamtning.filter((h) => h.fran === 'kolumn').length > 1 : harFil(rad))
                  const arVald = sida === 'fil' ? props.vald === rad : mal !== undefined && rad === mal
                  const bort = rad >= 0 && props.kolumner[rad]!.med === false
                  const kanTaEmot = sida === 'huvud' && mal === undefined && props.vald !== null && rad >= 0 && !harFil(rad)
                  const laggPaMal = sida === 'fil' && mal !== undefined && rad >= 0 && rad !== mal
                  return (
                    <th key={c.id} class={`parningsprov__th${parad ? ' parningsprov__th--parad' : ''}${arVald ? ' parningsprov__th--vald' : ''}${kanTaEmot ? ' parningsprov__th--mal' : ''}${bort ? ' parningsprov__th--bort' : ''}`}>
                      <button
                        class="parningsprov__rubrikknapp"
                        title={laggPaMal ? tf('Lägg {0} på raden {1}', c.name, malnamn) : sida === 'fil' ? t('Välj den här kolumnen') : kanTaEmot ? tf('Lägg den valda här, under {0}', c.name) : undefined}
                        disabled={(sida === 'huvud' && !kanTaEmot) || (sida === 'fil' && mal !== undefined && !laggPaMal)}
                        aria-pressed={arVald}
                        onClick={() => {
                          if (rad < 0) return
                          if (laggPaMal) props.onFlytta(rad, props.fil, mal!)
                          else if (sida === 'fil') props.onVald(props.vald === rad ? null : rad)
                          else if (props.vald !== null) {
                            props.onFlytta(props.vald, props.fil, rad)
                            props.onVald(null)
                          }
                        }}
                      >
                        {c.name}
                        {parad && <span class="parningsprov__marke"> ✓</span>}
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: antal }, (_, i) => {
                const fysisk = r.rader[i]!
                return (
                  <tr key={i}>
                    {kol.map((c) => (
                      <td key={c.id}>{getCell(c, fysisk)}</td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  return (
    <div class="parningsprov">
      {tabell(props.huvud, 'huvud')}
      {tabell(props.fil, 'fil')}
    </div>
  )
}
