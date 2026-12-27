import { useState } from 'preact/hooks'
import { antalKallor, TOMT, type Malkolumn } from '../core/ops/stapla.js'
import { visibleColumns } from '../core/frame/frame.js'
import { formatCount } from '../core/locale/sv.js'
import { t, tf } from './sprak.js'
import type { Aliaskalla, Prov } from './Aliaskarta.jsx'

/** Så lång en ledtråd får bli innan den klipps. */
const PROVLANGD = 22

/**
 * Kolumnkartan: samma koppling som Aliaskartan, men som brickor man drar.
 *
 * En rad per målkolumn, en spalt per fil, och i varje ruta en bricka med
 * filens kolumn. Hör brickan hemma på en annan rad drar man dit den; ligger
 * det redan en bricka där byter de plats. Raden visar sitt läge med färg:
 * gul kant = verktyget frågar, grå = hoppas över. Tim (2026-12-27) ville ha
 * ett mer visuellt sätt att matcha värdena, vid sidan av listan.
 *
 * Kartan räknar ingenting själv: allt går via samma återanrop som listan,
 * så att de två vyerna alltid visar samma sak.
 */
export function Kolumnkarta(props: {
  kallor: readonly Aliaskalla[]
  kolumner: readonly Malkolumn[]
  prov: readonly (readonly Prov[])[]
  blirTomma: readonly boolean[]
  namnLast: boolean
  onNamn: (rad: number, namn: string) => void
  onBeslut: (rad: number, med: boolean | null) => void
  /** Flytta filens bricka från en rad till en annan (byter plats om rutan är upptagen). */
  onFlytta: (fran: number, kalla: number, till: number) => void
  /** Efter Steg för steg: visa bara det som är valt, med en knapp för resten. */
  baraValda?: boolean
  onBaraValda?: (v: boolean) => void
  /** Plockaren styrd utifrån, så att datavyn nertill kan visa filerna och stänga den (Tim, 2026-12-27). */
  plock?: { rad: number; kalla: number } | null
  onPlock?: (p: { rad: number; kalla: number } | null) => void
}) {
  const [drar, setDrar] = useState<{ rad: number; kalla: number } | null>(null)
  const [over, setOver] = useState<number | null>(null)
  /* Vald bricka för den som hellre klickar än drar: bricka, sedan rad. */
  const [vald, setVald] = useState<{ rad: number; kalla: number } | null>(null)
  /*
   * Plockaren: klick på en tom ruta fäller ut filens kolumner under raden —
   * de lediga först, sedan de som redan sitter på en annan rad, med
   * provvärde — så att man ser vad som hör hemma där och kan dra eller
   * klicka in rätt kolumn (Tim, 2026-12-27).
   */
  const [plockIntern, setPlockIntern] = useState<{ rad: number; kalla: number } | null>(null)
  const plock = props.onPlock ? (props.plock ?? null) : plockIntern
  const setPlock = props.onPlock ?? setPlockIntern
  const radFor = (kalla: number, colId: string) =>
    props.kolumner.findIndex((k) => {
      const h = k.hamtning[kalla] ?? TOMT
      return h.fran === 'kolumn' && h.colId === colId
    })
  const slapp = (till: number) => {
    if (drar && drar.rad !== till) props.onFlytta(drar.rad, drar.kalla, till)
    setDrar(null)
    setOver(null)
  }
  const dolda = props.kolumner.filter((k) => k.med !== true).length
  const mall = `minmax(170px, 1.2fr) repeat(${props.kallor.length}, minmax(120px, 1fr)) 150px`
  return (
    <div class="kolkarta__omslag">
    <div class="kolkarta" style={{ '--kolkarta-mall': mall } as never}>
      <div class="kolkarta__rad kolkarta__rad--rubrik">
        <div class="kolkarta__mal">{t('Målkolumn')}</div>
        {props.kallor.map((k, j) => (
          <div key={k.id} class={`kolkarta__filrubrik kolkarta__fil-${(j % 8) + 1}`}>
            <span class="kolkarta__filprick" aria-hidden="true" />
            {k.frame.name}
          </div>
        ))}
        <div class="kolkarta__beslut">{t('Med')}</div>
      </div>
      {props.kolumner.map((kol, i) => {
        if (props.baraValda && kol.med !== true) return null
        const fyllda = antalKallor(kol.hamtning)
        const lage = kol.med === null ? 'fraga' : kol.med ? 'med' : 'av'
        return (
          <>
          <div
            key={kol.forslagsnamn}
            class={`kolkarta__rad kolkarta__rad--${lage}${over === i && drar && drar.rad !== i ? ' kolkarta__rad--over' : ''}`}
            onDragOver={(e) => {
              if (!drar) return
              e.preventDefault()
              if (over !== i) setOver(i)
            }}
            onDragLeave={() => over === i && setOver(null)}
            onClick={(e) => {
              if (!vald || vald.rad === i) return
              if ((e.target as HTMLElement).closest('button, input, label')) return
              props.onFlytta(vald.rad, vald.kalla, i)
              setVald(null)
            }}
            onDrop={(e) => {
              e.preventDefault()
              slapp(i)
            }}
          >
            <div class="kolkarta__mal">
              {props.namnLast ? (
                <span class="kolkarta__namn">{kol.namn}</span>
              ) : (
                <input
                  class="kolkarta__namnfalt"
                  value={kol.namn}
                  aria-label={tf('Namn på målkolumn {0}', i + 1)}
                  onInput={(e) => props.onNamn(i, (e.currentTarget as HTMLInputElement).value)}
                />
              )}
              <span class="kolkarta__not">
                {fyllda < props.kallor.length
                  ? tf('finns i {0} av {1}', formatCount(fyllda), formatCount(props.kallor.length))
                  : t('finns i alla')}
                {props.blirTomma[i] && ` · ${t('Blir tom i hela resultatet')}`}
              </span>
            </div>
            {props.kallor.map((kalla, j) => {
              const h = kol.hamtning[j] ?? TOMT
              const kol2 = h.fran === 'kolumn' ? kalla.frame.columns.find((c) => c.id === h.colId) : undefined
              const prov = props.prov[i]?.[j] ?? null
              const lyft = drar && drar.rad === i && drar.kalla === j
              const arVald = vald !== null && vald.rad === i && vald.kalla === j
              const aktiv = drar ?? vald
              return (
                <div key={kalla.id} class="kolkarta__ruta">
                  {kol2 ? (
                    <div
                      class={`kolkarta__bricka kolkarta__fil-${(j % 8) + 1}${lyft ? ' kolkarta__bricka--lyft' : ''}${arVald ? ' kolkarta__bricka--vald' : ''}`}
                      draggable
                      role="button"
                      tabIndex={0}
                      aria-pressed={arVald}
                      title={t('Dra till raden där kolumnen hör hemma, eller klicka och välj sedan rad.')}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (vald && vald.rad !== i) {
                          // Klick på en annan rads bricka: byt plats med den.
                          props.onFlytta(vald.rad, vald.kalla, i)
                          setVald(null)
                        } else setVald(arVald ? null : { rad: i, kalla: j })
                      }}
                      onDragStart={(e) => {
                        setDrar({ rad: i, kalla: j })
                        e.dataTransfer?.setData('text/plain', kol2?.name ?? '')
                        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
                      }}
                      onDragEnd={() => {
                        setDrar(null)
                        setOver(null)
                      }}
                    >
                      <span class="kolkarta__grepp" aria-hidden="true">
                        ⋮⋮
                      </span>
                      <span class="kolkarta__brickanamn">{kol2?.name}</span>
                      {prov === 'tom' ? (
                        <span class="kolkarta__prov kolkarta__prov--tom">{t('alla tomma')}</span>
                      ) : prov ? (
                        <span class="kolkarta__prov">{kapa(prov.varde)}</span>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      class={`kolkarta__tom${aktiv && aktiv.kalla === j && aktiv.rad !== i ? ' kolkarta__tom--mal' : ''}${plock && plock.rad === i && plock.kalla === j ? ' kolkarta__tom--oppen' : ''}`}
                      title={tf('Välj kolumn ur {0}', kalla.frame.name)}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (vald && vald.rad !== i) {
                          props.onFlytta(vald.rad, vald.kalla, i)
                          setVald(null)
                          return
                        }
                        setPlock(plock && plock.rad === i && plock.kalla === j ? null : { rad: i, kalla: j })
                      }}
                    >
                      {aktiv && aktiv.kalla === j && aktiv.rad !== i ? (drar ? t('Släpp här') : t('Lägg här')) : t('Välj…')}
                    </button>
                  )}
                </div>
              )
            })}
            <div class="kolkarta__beslut">
              {kol.med === null ? (
                <>
                  <button class="knapp knapp--liten knapp--primar" onClick={() => props.onBeslut(i, true)}>
                    {t('Ta med')}
                  </button>
                  <button class="knapp knapp--liten" onClick={() => props.onBeslut(i, false)}>
                    {t('Hoppa över')}
                  </button>
                </>
              ) : (
                <>
                  <label class="kryss">
                    <input
                      type="checkbox"
                      checked={kol.med}
                      aria-label={tf('Ta med {0}', kol.namn)}
                      onChange={(e) => props.onBeslut(i, (e.currentTarget as HTMLInputElement).checked)}
                    />
                  </label>
                  {kol.fraga === true && (
                    <button
                      class="knapp knapp--tyst knapp--ikon"
                      aria-label={tf('Fråga igen om {0}', kol.namn)}
                      title={t('Fråga igen')}
                      onClick={() => props.onBeslut(i, null)}
                    >
                      ↺
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          {plock && plock.rad === i && (() => {
            const j = plock.kalla
            const kalla = props.kallor[j]!
            const alla = visibleColumns(kalla.frame).map((c) => {
              const r = radFor(j, c.id)
              const k = r >= 0 ? props.kolumner[r] : undefined
              const ledig = !k || antalKallor(k.hamtning) === 1 || (props.baraValda === true && k.med !== true)
              return { c, r, k, ledig }
            })
            const lediga = alla.filter((x) => x.ledig)
            const upptagna = alla.filter((x) => !x.ledig)
            const bricka = (x: (typeof alla)[number]) => (
              <button
                key={x.c.id}
                class={`kolkarta__bricka kolkarta__fil-${(j % 8) + 1}${x.ledig ? '' : ' kolkarta__bricka--upptagen'}`}
                draggable={x.r >= 0}
                title={x.ledig ? t('Klicka eller dra hit till rutan.') : tf('Sitter på raden {0}. Klicka för att flytta hit.', x.k!.namn)}
                onClick={() => {
                  if (x.r < 0) return
                  props.onFlytta(x.r, j, i)
                  setPlock(null)
                }}
                onDragStart={(e) => {
                  if (x.r < 0) return
                  setDrar({ rad: x.r, kalla: j })
                  e.dataTransfer?.setData('text/plain', x.c.name)
                }}
                onDragEnd={() => {
                  setDrar(null)
                  setOver(null)
                }}
              >
                <span class="kolkarta__brickanamn">{x.c.name}</span>
                {x.r >= 0 && props.prov[x.r]?.[j] && props.prov[x.r]![j] !== 'tom' && (
                  <span class="kolkarta__prov">{kapa((props.prov[x.r]![j] as { varde: string }).varde)}</span>
                )}
                {!x.ledig && <span class="kolkarta__prov">{tf('på {0}', x.k!.namn)}</span>}
              </button>
            )
            return (
              <div class="kolkarta__plockare" key={`${kol.forslagsnamn}-plock`}>
                <div class="kolkarta__plockrubrik">
                  <span class={`kolkarta__filprick kolkarta__fil-${(j % 8) + 1}`} aria-hidden="true" />
                  {tf('Kolumner i {0} för raden {1}', kalla.frame.name, kol.namn)}
                  <button class="knapp knapp--tyst knapp--ikon" aria-label={t('Stäng')} onClick={() => setPlock(null)}>
                    ✕
                  </button>
                </div>
                {lediga.length > 0 && (
                  <div class="kolkarta__plockgrupp">
                    <span class="kolkarta__plocketikett">{t('Lediga')}</span>
                    {lediga.map(bricka)}
                  </div>
                )}
                {upptagna.length > 0 && (
                  <div class="kolkarta__plockgrupp">
                    <span class="kolkarta__plocketikett">{t('Redan på plats')}</span>
                    {upptagna.map(bricka)}
                  </div>
                )}
                {alla.length === 0 && <span class="kolkarta__plocketikett">{t('Filen har inga kolumner.')}</span>}
              </div>
            )
          })()}
          </>
        )
      })}
      {props.onBaraValda && dolda > 0 && (
        <p class="kolkarta__hjalp">
          {props.baraValda ? (
            <>
              {tf('{0} bortvalda eller obeslutade visas inte.', formatCount(dolda))}{' '}
              <button class="lank" onClick={() => props.onBaraValda!(false)}>
                {t('Visa dem')}
              </button>
            </>
          ) : (
            <button class="lank" onClick={() => props.onBaraValda!(true)}>
              {t('Visa bara de valda')}
            </button>
          )}
        </p>
      )}
      <p class="kolkarta__hjalp">
        {t('Varje rad blir en kolumn i resultatet. Dra en bricka (eller klicka den och sedan raden) till raden den hör ihop med; ligger det redan en bricka där byter de plats. Standardvärden finns i listan.')}
      </p>
    </div>
    </div>
  )
}

function kapa(varde: string): string {
  return varde.length > PROVLANGD ? `${varde.slice(0, PROVLANGD - 1)}…` : varde
}
