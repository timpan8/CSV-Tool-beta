import { useMemo } from 'preact/hooks'
import type { Column, Frame } from '../core/types.js'
import { getCell } from '../core/frame/column.js'
import { formatCount } from '../core/locale/sv.js'
import { kolumner as kolumnerText, rader as raderText, t, tf } from './sprak.js'

/** Så många rader som ritas på riktigt; resten blir en rad med antalet. */
const TAK = 500

/**
 * Hela resultatet av ett flerfilsjobb, att titta på utan att något sparas.
 *
 * Tim 2026-12-27: "en knapp för att se resultatet utan att spara det i varken
 * ny flik eller i befintlig flik". Rutan lägger sig över jobbets vy, med egen
 * fot: tillbaka till inställningarna, eller kör på riktigt direkt härifrån.
 * Ramen byggs av samma funktion som knappen använder, så det man ser är det
 * man får.
 */
export function Forhandsgranskning(props: {
  frame: Frame | null
  /** Klass på en cell, t.ex. färgen jämförelsen skulle ge. */
  cellklass?: (col: Column, rad: number) => string | undefined
  /** Vad som händer om man kör, t.ex. "blir en ny flik". */
  text: string
  knapp: string
  kanKora: boolean
  onKor: () => void
  onTillbaka: () => void
}) {
  const { frame } = props
  const rader = useMemo(() => {
    if (!frame) return []
    const n = Math.min(frame.view.length, TAK)
    return Array.from({ length: n }, (_, i) => frame.view[i]!)
  }, [frame])
  const fler = frame ? frame.view.length - rader.length : 0
  return (
    <div class="forhandsgranskning" role="region" aria-label={t('Förhandsgranskning')}>
      <div class="forhandsgranskning__rubrik">
        <button class="lank" onClick={props.onTillbaka}>
          {t('‹ Tillbaka till inställningarna')}
        </button>
        <span class="forhandsgranskning__titel">{t('Så blir resultatet')}</span>
        {frame && (
          <span class="panel__rubrik__antal">
            {raderText(frame.rowCount)} · {kolumnerText(frame.columns.length)}
          </span>
        )}
        <span class="forhandsgranskning__notis">{t('Inget är sparat. Det här är bara en titt.')}</span>
      </div>
      <div class="forhandsgranskning__kropp">
        {!frame ? (
          <p class="restlista__tom">{t('Det finns inget resultat att visa än.')}</p>
        ) : (
          <table class="fortab forhandsgranskning__tabell">
            <thead>
              <tr>
                <th class="fortab__rad">#</th>
                {frame.columns.map((c) => (
                  <th key={c.id}>{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rader.map((rad, i) => (
                <tr key={rad}>
                  <td class="fortab__rad">{formatCount(i + 1)}</td>
                  {frame.columns.map((c) => (
                    <td key={c.id} class={props.cellklass?.(c, rad)}>
                      {getCell(c, rad)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {fler > 0 && <p class="verktyg__sammanfattning">{tf('och {0} till', raderText(fler))}</p>}
      </div>
      <div class="forhandsgranskning__fot">
        <span class="forhandsgranskning__text">{props.text}</span>
        <button class="knapp" onClick={props.onTillbaka}>
          {t('‹ Tillbaka')}
        </button>
        <button class="knapp knapp--primar" disabled={!props.kanKora} onClick={props.onKor}>
          {props.knapp}
        </button>
      </div>
    </div>
  )
}
