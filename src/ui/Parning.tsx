import { useState } from 'preact/hooks'
import { visibleColumns } from '../core/frame/frame.js'
import { TOMT, type Malkolumn } from '../core/ops/stapla.js'
import { formatCount } from '../core/locale/sv.js'
import { t, tf } from './sprak.js'
import { Val } from './parts.js'
import type { Aliaskalla, Prov } from './Aliaskarta.jsx'
import { automatcha } from './automatch.js'
import { notify } from '../state/store.js'

type Ordning = 'fil' | 'parade' | 'bara'

/** Så lång en ledtråd får bli innan den klipps. */
const PROVLANGD = 24

/**
 * Guidad parning, en fil i taget.
 *
 * Huvudfilen står till vänster med resultatets kolumner så långt; nästa fil
 * står till höger med sina kolumner som brickor. Man drar en bricka till
 * raden den hör ihop med, eller klickar brickan och sedan raden. Det som inte
 * paras blir egna kolumner, med frågan Ta med/Hoppa över i kartan efteråt.
 * Nästa steg: samma vänstersida, nästa fil till höger. Efter sista filen
 * landar man i kartan. Tims förslag (2026-12-27): halva skärmen huvudfilen,
 * halva nästa fil, och para ihop fälten — enklare än att se alla filer på
 * en gång.
 *
 * Komponenten äger inget av kopplingen: den läser samma `kolumner` som
 * listan och kartan och ändrar genom samma återanrop.
 */
/** Huvudfilen först, sedan de andra i filernas ordning. Delas med datavyn. */
export function parningsordning(antal: number, huvud: number): number[] {
  return [huvud, ...Array.from({ length: antal }, (_, j) => j).filter((j) => j !== huvud)]
}

export function Parning(props: {
  kallor: readonly Aliaskalla[]
  kolumner: readonly Malkolumn[]
  prov: readonly (readonly Prov[])[]
  /** Huvudfilens plats i `kallor`. */
  huvud: number
  onHuvud: (kalla: number) => void
  /** Flytta filens bricka från en rad till en annan. */
  onFlytta: (fran: number, kalla: number, till: number) => void
  /** Flera flyttar på en gång, som ett steg. */
  onFlyttaFlera: (flyttar: { fran: number; till: number }[], kalla: number) => void
  /** Raderna varje fil bidrar med, för innehållsjämförelsen. */
  rader: readonly { rader: ArrayLike<number> }[]
  /** Lösgör filens bricka ur raden: den blir en egen rad igen. */
  onLosgor: (rad: number, kalla: number) => void
  /** Sista steget klart: visa kartan. */
  onKlar: () => void
  /** På väg in i reststeget: huvudfilens obeslutade rader blir med. */
  onTillRest: () => void
  /** Ta med eller hoppa över en rad: ett klick bort direkt här. */
  onBeslut: (rad: number, med: boolean | null) => void
  /** Flera rader på en gång, så att "Hoppa över de oparade" blir ett ångrasteg och inte tio. */
  onBeslutFlera: (rader: readonly number[], med: boolean | null) => void
  /** Steget (0 = andra filen) och den valda brickan delas med datavyn nertill. */
  steg: number
  onSteg: (steg: number) => void
  vald: number | null
  onVald: (rad: number | null) => void
}) {
  const { steg, onSteg: setSteg, vald, onVald: setVald } = props
  const [drar, setDrar] = useState<number | null>(null)
  /*
   * Ordningen till vänster: filens ordning, parade först, eller bara de
   * parade. Tim (2026-12-27): "gruppera matchade över dom som inte är
   * matchade, eller iallafall valet att sortera så för bättre översikt".
   */
  const [sortering, setSortering] = useState<Ordning>('fil')
  const [over, setOver] = useState<number | null>(null)

  // Huvudfilen först, sedan de andra i filernas ordning.
  const ordning = parningsordning(props.kallor.length, props.huvud)
  const antalSteg = ordning.length - 1
  if (antalSteg < 1) return <p class="parning__tom">{t('Välj minst två filer att stapla.')}</p>
  /*
   * Efter sista filen kommer ett eget steg för det som blev över: kolumner
   * som bara finns i de andra filerna och inte parades. Förut gömdes de
   * bakom "N bortvalda visas inte" i kartan; Tim (2026-12-27) ville ha ett
   * tydligt steg "det här blev över, vad gör vi med det?".
   */
  const arRest = steg >= antalSteg
  const k = Math.min(steg, antalSteg - 1)
  const j = ordning[k + 1]!
  const fil = props.kallor[j]!
  /*
   * Vänstersidan är huvudfilens kolumner, samma i varje steg. Växte den med
   * det som inte parades i tidigare filer hade fil tre mötts av kolumner som
   * fil två aldrig sågs mot, och Föregående hade visat en annan lista än
   * första gången (Tim, 2026-12-27). Det som inte hör till huvudfilen samlas
   * i stället i kartan efteråt, där man kan lägga ihop dem med varandra.
   */

  const harKalla = (kol: Malkolumn, kalla: number) => (kol.hamtning[kalla] ?? TOMT).fran === 'kolumn'
  // Vänster: rader som har en källa i någon fil som redan är med.
  const vanster = props.kolumner.map((_, i) => i).filter((i) => harKalla(props.kolumner[i]!, props.huvud))
  // Höger: filens brickor som ännu inte sitter på någon av vänsterraderna.
  const hoger = props.kolumner.map((_, i) => i).filter((i) => harKalla(props.kolumner[i]!, j) && !vanster.includes(i))
  const namnFor = (i: number) => {
    const h = props.kolumner[i]!.hamtning[j] ?? TOMT
    return h.fran === 'kolumn' ? (fil.frame.columns.find((c) => c.id === h.colId)?.name ?? '?') : ''
  }
  const provFor = (i: number, kalla: number) => {
    const p = props.prov[i]?.[kalla] ?? null
    return p === 'tom' ? <span class="parning__prov parning__prov--tom">{t('alla tomma')}</span> : p ? <span class="parning__prov">{kapa(p.varde)}</span> : null
  }
  const para = (fran: number, till: number) => {
    if (fran === till) return
    props.onFlytta(fran, j, till)
    setVald(null)
    setDrar(null)
    setOver(null)
  }
  const parade = vanster.filter((i) => harKalla(props.kolumner[i]!, j)).length
  /*
   * Automatcha: det som är kvar till höger mot de lediga raderna till
   * vänster, på innehåll först och namn sedan. Bara ett förslag som körs
   * när man ber om det — och varje par går att lossa igen.
   */
  const automatchaNu = () => {
    const lediga = vanster.filter((i) => !harKalla(props.kolumner[i]!, j) && !bort(i))
    const kvar = hoger.filter((i) => !bort(i) && !egen(i))
    const kolAv = (i: number, kalla: number) => {
      const h = props.kolumner[i]!.hamtning[kalla]!
      return h.fran === 'kolumn' ? props.kallor[kalla]!.frame.columns.find((c) => c.id === h.colId) : undefined
    }
    const a = lediga.map((i) => ({ col: kolAv(i, props.huvud)!, rader: props.rader[props.huvud]?.rader ?? [] }))
    const b = kvar.map((i) => ({ col: kolAv(i, j)!, rader: props.rader[j]?.rader ?? [] }))
    const par = automatcha(a, b)
    if (par.length === 0) {
      notify(t('Hittade inget att para: inga kolumner med samma värden eller liknande namn.'))
      return
    }
    props.onFlyttaFlera(par.map((p) => ({ fran: kvar[p.b]!, till: lediga[p.a]! })), j)
    notify(
      tf('Automatchade {0}: {1}', formatCount(par.length), par.map((p) => `${b[p.b]!.col.name} → ${a[p.a]!.col.name}`).join(', ')),
      { tid: 8000 },
    )
  }
  const bort = (i: number) => props.kolumner[i]!.med === false
  const oparade = vanster.filter((i) => !harKalla(props.kolumner[i]!, j))
  const oparadeKvar = oparade.filter((i) => !bort(i))
  // Vänsterraderna i vald ordning: parade, sedan oparade, bortvalda sist.
  const rang = (i: number) => (harKalla(props.kolumner[i]!, j) ? 0 : bort(i) ? 2 : 1)
  const vansterVisade =
    sortering === 'fil' ? vanster : sortering === 'bara' ? vanster.filter((i) => rang(i) === 0) : [...vanster].sort((a, b) => rang(a) - rang(b))
  const doldaVanster = vanster.length - vansterVisade.length
  const egen = (i: number) => props.kolumner[i]!.med === true
  const hogerMed = hoger.filter((i) => !bort(i) && !egen(i))
  const hogerBort = hoger.filter(bort)
  const hogerEgna = hoger.filter(egen)
  // Resten: det som inte är en huvudfilsrad och inte redan tagits med.
  const rest = props.kolumner.map((_, i) => i).filter((i) => !vanster.includes(i))
  const andraFiler = (i: number) =>
    props.kallor
      .map((x, g) => (g !== j && g !== props.huvud && harKalla(props.kolumner[i]!, g) ? x.frame.name : null))
      .filter((x): x is string => x !== null)

  return (
    <div class="parning">
      <div class="parning__topp">
        <label class="parning__huvudval">
          {t('Huvudfil')}
          <select
            class="nivarad__kolumn"
            value={String(props.huvud)}
            onChange={(e) => {
              props.onHuvud(Number((e.currentTarget as HTMLSelectElement).value))
              setSteg(0)
            }}
          >
            {props.kallor.map((x, i) => (
              <option key={x.id} value={String(i)}>
                {x.frame.name}
              </option>
            ))}
          </select>
        </label>
        <span class="parning__steg">
          {arRest ? (
            <>
              {tf('Steg {0} av {1}', formatCount(antalSteg + 1), formatCount(antalSteg + 1))} · <b>{t('Det som blev över')}</b> ·{' '}
              {tf('{0} att besluta', formatCount(rest.filter((i) => props.kolumner[i]!.med === null).length))}
            </>
          ) : (
            <>
              {tf('Fil {0} av {1}', formatCount(k + 2), formatCount(ordning.length))} · <b>{fil.frame.name}</b> ·{' '}
              {tf('{0} av {1} parade', formatCount(parade), formatCount(visibleColumns(fil.frame).length))}
            </>
          )}
        </span>
        <span class="parning__knappar">
          {!arRest && (
            <button
              class="knapp"
              disabled={hogerMed.length === 0}
              title={t('Parar det som är kvar mot lediga rader: samma värden först, liknande namn sedan. Går att lossa.')}
              onClick={automatchaNu}
            >
              {t('Automatcha')}
            </button>
          )}
          <button class="knapp" disabled={steg === 0} onClick={() => setSteg(arRest ? antalSteg - 1 : k - 1)}>
            {t('‹ Föregående')}
          </button>
          {arRest ? (
            <button class="knapp knapp--primar" onClick={props.onKlar}>
              {t('Klart, visa kartan ›')}
            </button>
          ) : k < antalSteg - 1 ? (
            <button class="knapp knapp--primar" onClick={() => setSteg(k + 1)}>
              {t('Nästa fil ›')}
            </button>
          ) : (
            <button
              class="knapp knapp--primar"
              onClick={() => {
                props.onTillRest()
                setSteg(antalSteg)
              }}
            >
              {t('Nästa: det som blev över ›')}
            </button>
          )}
        </span>
      </div>
      {arRest ? (
        <Reststeg kallor={props.kallor} kolumner={props.kolumner} prov={props.prov} rader={rest} huvud={props.huvud} onBeslut={props.onBeslut} onBeslutFlera={props.onBeslutFlera} />
      ) : (
      <div class="parning__halvor">
        <div class="parning__halva">
          <div class="parning__rubrik">
            {t('Huvudfilens kolumner')}
            <span class="parning__hjalp">
              {vald !== null ? t('Klicka på raden brickan hör ihop med.') : t('Dra en bricka hit, eller klicka bricka och sedan rad.')}
            </span>
            <div class="parning__ordning">
              <Val<Ordning>
                etikett={t('Ordning')}
                valt={sortering}
                onValj={setSortering}
                varden={[
                  { varde: 'fil', etikett: t('Filens ordning') },
                  { varde: 'parade', etikett: t('Parade först') },
                  { varde: 'bara', etikett: t('Bara parade') },
                ]}
              />
              {oparade.length > 0 && (
                <button
                  class="knapp knapp--liten"
                  title={t(
                    oparadeKvar.length > 0
                      ? 'Hoppa över alla huvudfilens kolumner som inte fått en bricka från den här filen.'
                      : 'Ta med de överhoppade kolumnerna igen.',
                  )}
                  onClick={() => props.onBeslutFlera(oparadeKvar.length > 0 ? oparadeKvar : oparade, oparadeKvar.length > 0 ? false : true)}
                >
                  {oparadeKvar.length > 0 ? tf('Hoppa över de {0} oparade', formatCount(oparadeKvar.length)) : tf('Ta med de {0} oparade igen', formatCount(oparade.length))}
                </button>
              )}
            </div>
          </div>
          <div class="parning__lista">
            {doldaVanster > 0 && (
              <p class="parning__dolda">
                {tf('{0} oparade visas inte.', formatCount(doldaVanster))}{' '}
                <button class="lank" onClick={() => setSortering('parade')}>
                  {t('Visa dem')}
                </button>
              </p>
            )}
            {vansterVisade.map((i) => {
              const kol = props.kolumner[i]!
              const har = harKalla(kol, j)
              const mal = (drar !== null || vald !== null) && !har && !bort(i)
              return (
                <div
                  key={kol.forslagsnamn}
                  class={`parning__rad${har ? ' parning__rad--parad' : ''}${mal ? ' parning__rad--mal' : ''}${over === i ? ' parning__rad--over' : ''}${bort(i) ? ' parning__rad--bort' : ''}`}
                  onClick={() => vald !== null && para(vald, i)}
                  onDragOver={(e) => {
                    if (drar === null) return
                    e.preventDefault()
                    if (over !== i) setOver(i)
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (drar !== null) para(drar, i)
                  }}
                >
                  <div class="parning__mal">
                    <span class="parning__namn">
                      {kol.namn}
                      <button
                        class="parning__bortknapp"
                        title={t(bort(i) ? 'Ta med i resultatet igen' : 'Hoppa över: ta inte med kolumnen i resultatet')}
                        aria-label={tf(bort(i) ? 'Ta med {0} igen' : 'Hoppa över {0}', kol.namn)}
                        onClick={(e) => {
                          e.stopPropagation()
                          props.onBeslut(i, bort(i) ? true : false)
                        }}
                      >
                        {bort(i) ? t('Ta med') : '✕'}
                      </button>
                    </span>
                    {(() => {
                      const h = kol.hamtning[props.huvud]!
                      const c = h.fran === 'kolumn' ? props.kallor[props.huvud]!.frame.columns.find((x) => x.id === h.colId) : undefined
                      return c && c.name !== kol.namn ? <span class="parning__not">{c.name}</span> : null
                    })()}
                    {provFor(i, props.huvud)}
                  </div>
                  <div class="parning__slot">
                    {har ? (
                      <span class={`parning__bricka parning__bricka--fast kolkarta__fil-${(j % 8) + 1}`}>
                        <span class="parning__brickanamn">{namnFor(i)}</span>
                        {provFor(i, j)}
                        <button
                          class="knapp knapp--tyst knapp--ikon"
                          title={t('Lossa')}
                          aria-label={tf('Lossa {0}', namnFor(i))}
                          onClick={(e) => {
                            e.stopPropagation()
                            props.onLosgor(i, j)
                          }}
                        >
                          ✕
                        </button>
                      </span>
                    ) : (
                      <span class="parning__ledig">{mal ? t('Släpp här') : '—'}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div class="parning__halva parning__halva--hoger">
          <div class="parning__rubrik">
            {fil.frame.name}
            <span class="parning__hjalp">
              {hoger.length === 0
                ? t('Allt är parat.')
                : tf('{0} kvar. Para mot huvudfilen, ✓ tar med som egen kolumn, ✕ hoppar över. Det som lämnas kvar tas inte med.', formatCount(hogerMed.length))}
            </span>
          </div>
          <div class="parning__brickor">
            {hogerMed.map((i) => (
              <span key={props.kolumner[i]!.forslagsnamn} class="parning__brickhallare">
              <button
                class={`parning__bricka kolkarta__fil-${(j % 8) + 1}${vald === i ? ' parning__bricka--vald' : ''}${drar === i ? ' parning__bricka--lyft' : ''}`}
                draggable
                title={t('Dra till raden den hör ihop med, eller klicka och välj rad.')}
                aria-pressed={vald === i}
                onClick={() => setVald(vald === i ? null : i)}
                onDragStart={(e) => {
                  setDrar(i)
                  setVald(null)
                  e.dataTransfer?.setData('text/plain', namnFor(i))
                  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
                }}
                onDragEnd={() => {
                  setDrar(null)
                  setOver(null)
                }}
              >
                <span class="parning__brickanamn">{namnFor(i)}</span>
                {provFor(i, j)}
                {andraFiler(i).length > 0 && <span class="parning__prov">{tf('även i {0}', andraFiler(i).join(', '))}</span>}
              </button>
              <button
                class="parning__bortknapp parning__bortknapp--bricka parning__bortknapp--egen"
                title={t('Ta med som egen kolumn i resultatet')}
                aria-label={tf('Ta med {0} som egen kolumn', namnFor(i))}
                onClick={() => {
                  props.onBeslut(i, true)
                  if (vald === i) setVald(null)
                }}
              >
                ✓
              </button>
              <button
                class="parning__bortknapp parning__bortknapp--bricka"
                title={t('Hoppa över: ta inte med kolumnen i resultatet')}
                aria-label={tf('Hoppa över {0}', namnFor(i))}
                onClick={() => {
                  props.onBeslut(i, false)
                  if (vald === i) setVald(null)
                }}
              >
                ✕
              </button>
              </span>
            ))}
            {hogerEgna.length > 0 && (
              <div class="parning__bortlista">
                <span class="parning__bortrubrik">{t('Egna kolumner')}</span>
                {hogerEgna.map((i) => (
                  <button
                    key={props.kolumner[i]!.forslagsnamn}
                    class={`parning__bricka parning__bricka--egen kolkarta__fil-${(j % 8) + 1}`}
                    title={t('Klicka för att ångra: kolumnen blir oparad igen.')}
                    onClick={() => props.onBeslut(i, null)}
                  >
                    <span class="parning__brickanamn">{namnFor(i)} ✓</span>
                  </button>
                ))}
              </div>
            )}
            {hogerBort.length > 0 && (
              <div class="parning__bortlista">
                <span class="parning__bortrubrik">{t('Hoppas över')}</span>
                {hogerBort.map((i) => (
                  <button
                    key={props.kolumner[i]!.forslagsnamn}
                    class="parning__bricka parning__bricka--bort"
                    title={t('Ta med i resultatet igen')}
                    onClick={() => props.onBeslut(i, true)}
                  >
                    <span class="parning__brickanamn">{namnFor(i)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  )
}

/**
 * Reststeget: kolumner som bara finns i de andra filerna och inte parades
 * med något i huvudfilen. Varje rad får Ta med (egen kolumn, tom för filer
 * som saknar den) eller Hoppa över, och det finns knappar för alla på en
 * gång. Det som lämnas obeslutat hoppas över när man trycker Klart.
 */
function Reststeg(props: {
  kallor: readonly Aliaskalla[]
  kolumner: readonly Malkolumn[]
  prov: readonly (readonly Prov[])[]
  rader: readonly number[]
  huvud: number
  onBeslut: (rad: number, med: boolean | null) => void
  onBeslutFlera: (rader: readonly number[], med: boolean | null) => void
}) {
  if (props.rader.length === 0) {
    return (
      <div class="rest">
        <p class="rest__tom">{t('Inget blev över: allt i de andra filerna parades med huvudfilen.')}</p>
      </div>
    )
  }
  const med = props.rader.filter((i) => props.kolumner[i]!.med === true)
  const bort = props.rader.filter((i) => props.kolumner[i]!.med === false)
  const kvar = props.rader.filter((i) => props.kolumner[i]!.med === null)
  return (
    <div class="rest">
      <div class="rest__topp">
        <p class="rest__hjalp">
          {t(
            'De här kolumnerna finns bara i de andra filerna och parades inte med något i huvudfilen. Tas de med blir de egna kolumner, tomma för filer som saknar dem. Det som lämnas obeslutat hoppas över.',
          )}
        </p>
        <div class="faltrad">
          <button class="knapp knapp--liten" disabled={med.length === props.rader.length} onClick={() => props.onBeslutFlera(props.rader, true)}>
            {t('Ta med alla')}
          </button>
          <button class="knapp knapp--liten" disabled={bort.length === props.rader.length} onClick={() => props.onBeslutFlera(props.rader, false)}>
            {t('Hoppa över alla')}
          </button>
          <span class="rest__antal">
            {tf('{0} med · {1} hoppas över · {2} obeslutade', formatCount(med.length), formatCount(bort.length), formatCount(kvar.length))}
          </span>
        </div>
      </div>
      <div class="rest__lista">
        {props.rader.map((i) => {
          const kol = props.kolumner[i]!
          const filer = props.kallor
            .map((x, g) => {
              const h = kol.hamtning[g] ?? TOMT
              if (h.fran !== 'kolumn') return null
              const c = x.frame.columns.find((c) => c.id === h.colId)
              return { g, fil: x.frame.name, namn: c?.name ?? '?' }
            })
            .filter((x): x is { g: number; fil: string; namn: string } => x !== null)
          const forsta = filer[0]
          const p = forsta ? props.prov[i]?.[forsta.g] : undefined
          return (
            <div key={kol.forslagsnamn} class={`rest__rad${kol.med === true ? ' rest__rad--med' : kol.med === false ? ' rest__rad--bort' : ''}`}>
              <div class="rest__namn">
                <b>{kol.namn}</b>
                <span class="rest__filer">
                  {filer.map((x) => (
                    <span key={x.g} class={`rest__fil kolkarta__fil-${(x.g % 8) + 1}`}>
                      {x.fil}
                      {x.namn !== kol.namn ? ` · ${x.namn}` : ''}
                    </span>
                  ))}
                </span>
                {p && p !== 'tom' && <span class="parning__prov">{kapa(p.varde)}</span>}
                {p === 'tom' && <span class="parning__prov parning__prov--tom">{t('alla tomma')}</span>}
              </div>
              <Val<'med' | 'bort'>
                etikett={kol.namn}
                valt={kol.med === true ? 'med' : kol.med === false ? 'bort' : null}
                onValj={(v) => props.onBeslut(i, v === 'med')}
                varden={[
                  { varde: 'med', etikett: t('Ta med') },
                  { varde: 'bort', etikett: t('Hoppa över') },
                ]}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function kapa(varde: string): string {
  return varde.length > PROVLANGD ? `${varde.slice(0, PROVLANGD - 1)}…` : varde
}
