import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { Column, Frame } from '../../core/types.js'
import type { ComponentChildren } from 'preact'
import { formatCount } from '../../core/locale/sv.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import {
  glomMinnet,
  laggTillGruppminne,
  laggTillKolumnminne,
  laggTillMinne,
  laggTillNamnvariant,
  laggTillPlatsminne,
  laggTillRadminnen,
  matchaMinne,
  minneslage,
  minnesfilstext,
  minnesforslag,
  minnestraffFor,
  minnet,
  sattMinneslage,
  taBortKolumnminne,
  taBortRadminne,
  saknadeNamn,
  taBortGruppminne,
  taBortNamngrupp,
  taBortPlatsminne,
  taProv,
  tolkaMinnesfil,
  uppdateraGruppminne,
  uppdateraKolumnminne,
  uppdateraNamngrupp,
  uppdateraPlatsminne,
  uppdateraRadminne,
  provStammer,
  type Kolumnminne,
  type Kolumnprov,
  type Minnesforslag,
} from '../../state/minne.js'
import { activeTabId, notify, tabs } from '../../state/store.js'
import { Notis, Val } from '../parts.jsx'
import { kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { Verktygsyta } from '../yta/Verktygsyta.jsx'

/*
 * Minnets panel till höger. Tre ansikten, i samma ruta:
 *
 * 1. Frågan, första gången: *Vill du att CSV-verkstan kommer ihåg sådant
 *    här?* Slå på, inte nu, fråga inte igen.
 * 2. Förslaget: raden som just togs bort, med en kryssruta per värde.
 * 3. Översikten: allt som ligger i Minnet, med spara till fil och läs in.
 *
 * Det är samma panel som Städa och Dubbletter använder, så den tar ingen
 * egen plats och försvinner när man stänger den.
 */
export function Minnespanel({
  frame,
  rev,
  onStang,
  onOppnaStada,
}: {
  frame: Frame | null
  rev: number
  onStang: () => void
  onOppnaStada: () => void
}) {
  const lage = minneslage.value
  const forslag = minnesforslag.value

  const klar = () => {
    minnesforslag.value = null
    onStang()
  }

  if (lage !== 'pa' && forslag) return <Fraga forslag={forslag} onStang={klar} />
  if (forslag?.typ === 'rader') return <KomIhagRader forslag={forslag} onStang={klar} />
  if (forslag?.typ === 'plats') return <KomIhagPlats forslag={forslag} onStang={klar} />
  return <Oversikt frame={frame} rev={rev} onStang={klar} onOppnaStada={onOppnaStada} />
}

/* ---------- Frågan ---------- */

function Fraga({ forslag, onStang }: { forslag: Minnesforslag; onStang: () => void }) {
  const slaPa = () => {
    sattMinneslage('pa')
    if (forslag.typ === 'kolumn') {
      laggTillKolumnminne(forslag.namn, forslag.prov)
      notify(tf('Kolumnen ”{0}” ligger nu i Minnet.', forslag.namn))
      onStang()
    }
    // Rader och platser: panelen ritas om som förslaget, nu när Minnet är på.
  }
  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={t('Kom ihåg sådant här?')}
      onStang={onStang}
      fot={{
        primar: { etikett: t('Slå på Minnet'), kor: slaPa },
        sekundar: { etikett: t('Inte nu'), kor: onStang },
        extra: [
          {
            etikett: t('Fråga inte igen'),
            kor: () => {
              sattMinneslage('aldrig')
              onStang()
            },
          },
        ],
      }}
    >
      <p class="minne__text">
        {forslag.typ === 'kolumn'
          ? tf('Med Minnet på kan CSV-verkstan komma ihåg att kolumnen ”{0}” ska bort, och föreslå det under Städa nästa gång en fil har den.', forslag.namn)
          : forslag.typ === 'plats'
            ? tf('Med Minnet på kan CSV-verkstan komma ihåg var kolumnen ”{0}” ska ligga, och ordna den under Städa nästa gång en fil har den.', forslag.namn)
            : t('Med Minnet på kan CSV-verkstan komma ihåg raderna du tar bort, känna igen dem i nästa fil och föreslå dem under Städa.')}
      </p>
      <p class="minne__text">
        {t('Minnet gör aldrig något självt. Det lär sig bara när du trycker Kom ihåg?, och det som matchar visas i Städa där du väljer.')}
      </p>
    </Verktygsyta>
  )
}

/* ---------- Förslaget: rader ---------- */

function KomIhagRader({ forslag, onStang }: { forslag: Extract<Minnesforslag, { typ: 'rader' }>; onStang: () => void }) {
  const [valda, setValda] = useState<Set<string>>(() => new Set())
  const flera = forslag.rader.length > 1

  const vaxla = (namn: string) =>
    setValda((v) => {
      const ny = new Set(v)
      if (ny.has(namn)) ny.delete(namn)
      else ny.add(namn)
      return ny
    })

  const lagg = () => {
    const n = laggTillRadminnen(
      forslag.rader.map((rad) => forslag.kolumner.filter((k) => valda.has(k)).map((namn) => ({ namn, varde: rad[namn] ?? '' }))),
    )
    notify(n === 0 ? t('Det låg redan i Minnet.') : tf('{0} ligger nu i Minnet.', raderText(n)))
    onStang()
  }

  // Värdena per kolumn: ett, eller de första tre när flera rader togs bort.
  const varden = (namn: string) => {
    const unika = [...new Set(forslag.rader.map((r) => r[namn] ?? '').filter((v) => v.trim() !== ''))]
    if (unika.length === 0) return null
    const visade = unika.slice(0, 3).join(' · ')
    return unika.length > 3 ? `${visade} · +${formatCount(unika.length - 3)}` : visade
  }

  return (
    <Verktygsyta
      yta="panel"
      titel={flera ? tf('Kom ihåg {0}', raderText(forslag.rader.length)) : t('Kom ihåg raden')}
      underrubrik={t('Vilka värden känner igen den i andra filer?')}
      onStang={onStang}
      fot={{
        primar: {
          etikett: t('Lägg i Minnet'),
          kan: valda.size > 0,
          titel: valda.size === 0 ? t('Kryssa i minst ett värde.') : undefined,
          kor: lagg,
        },
      }}
    >
      <div class="minne__varden">
        {forslag.kolumner.map((namn) => {
          const v = varden(namn)
          const pa = valda.has(namn)
          return (
            <button
              key={namn}
              class={`stadkort minnesval${pa ? ' stadkort--pa' : ''}${v === null ? ' stadkort--rent' : ''}`}
              role="checkbox"
              aria-checked={pa}
              disabled={v === null}
              onClick={() => vaxla(namn)}
            >
              <span class={`minnesval__ruta${pa ? ' minnesval__ruta--pa' : ''}`} aria-hidden="true">
                {pa ? '✓' : ''}
              </span>
              <span class="stadkort__text">
                <b>{namn}</b>
                <span class="minnesval__varde">{v ?? t('tomt')}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p class="minne__text">
        {t('Raden räknas som samma när något av de ikryssade värdena stämmer. Skiftläge och blanksteg spelar ingen roll.')}
      </p>
    </Verktygsyta>
  )
}

/* ---------- Förslaget: plats ---------- */

function KomIhagPlats({ forslag, onStang }: { forslag: Extract<Minnesforslag, { typ: 'plats' }>; onStang: () => void }) {
  type Valet = 'plats' | 'vanster' | 'hoger'
  const [val, setVal] = useState<Valet>('plats')
  const varden: { varde: Valet; etikett: string }[] = [{ varde: 'plats', etikett: tf('Ska ligga på plats {0}', formatCount(forslag.plats)) }]
  if (forslag.vanster) varden.push({ varde: 'vanster', etikett: tf('Ska ligga intill {0}', forslag.vanster) })
  if (forslag.hoger) varden.push({ varde: 'hoger', etikett: tf('Ska ligga intill {0}', forslag.hoger) })

  const lagg = () => {
    let ny: boolean
    if (val === 'plats') ny = laggTillPlatsminne(forslag.namn, forslag.plats)
    else if (val === 'vanster') ny = laggTillGruppminne([forslag.vanster!, forslag.namn])
    else ny = laggTillGruppminne([forslag.namn, forslag.hoger!])
    notify(ny ? t('Platsen ligger nu i Minnet.') : t('Det låg redan i Minnet.'))
    onStang()
  }

  return (
    <Verktygsyta
      yta="panel"
      titel={tf('Kom ihåg platsen för {0}', forslag.namn)}
      underrubrik={t('Nästa fil som har kolumnen får den ordnad under Städa.')}
      onStang={onStang}
      fot={{ primar: { etikett: t('Lägg i Minnet'), kor: lagg } }}
    >
      <div class="minne__varden">
        {varden.map((v) => {
          const pa = val === v.varde
          return (
            <button key={v.varde} class={`stadkort minnesval${pa ? ' stadkort--pa' : ''}`} role="radio" aria-checked={pa} onClick={() => setVal(v.varde)}>
              <span class={`minnesval__ruta minnesval__ruta--rund${pa ? ' minnesval__ruta--pa' : ''}`} aria-hidden="true">
                {pa ? '●' : ''}
              </span>
              <span class="stadkort__text">
                <b>{v.etikett}</b>
                <span>
                  {v.varde === 'plats'
                    ? t('Räknat från vänster. Finns flera på samma plats går den först som lades in först.')
                    : t('Intill varandra, i den här ordningen, var de än hamnar.')}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </Verktygsyta>
  )
}

/* ---------- Översikten ---------- */

const LAGEN = [
  { varde: 'pa', etikett: 'På' },
  { varde: 'av', etikett: 'Av' },
] as const

type Par = { namn: string; varde: string }

function Oversikt({
  frame,
  rev,
  onStang,
  onOppnaStada,
}: {
  frame: Frame | null
  rev: number
  onStang: () => void
  onOppnaStada: () => void
}) {
  const m = minnet.value
  const lage = minneslage.value
  const filinput = useRef<HTMLInputElement>(null)
  const [fel, setFel] = useState<string | null>(null)
  /** Posten som redigeras: ett id, `'ny-rad'`, `'ny-kolumn'`, `'ny-plats'`, `'ny-grupp'` eller inget. */
  const [redigerar, setRedigerar] = useState<string | null>(null)
  const traff = frame && lage === 'pa' ? minnestraffFor(frame, rev) : null
  const tomt = m.rader.length === 0 && m.kolumner.length === 0 && m.platser.length === 0 && m.grupper.length === 0 && m.namn.length === 0
  // Namn Minnet nämner som inte finns i den öppna filen: där frågan *Heter den något annat här?* hör hemma.
  const saknade = useMemo(() => (frame && lage === 'pa' ? saknadeNamn(frame, m) : []), [frame, rev, m, lage])

  // Panelen öppnad utan förslag: då är det översikten man vill ha, även om
  // ett gammalt förslag låg kvar.
  useEffect(() => {
    minnesforslag.value = null
  }, [])

  // Kolumnnamnen i de öppna filerna, som förslag när man skriver.
  const kolumnnamn = useMemo(() => {
    const namn = new Set<string>()
    for (const tab of tabs.value) for (const c of tab.frame.columns) namn.add(c.name)
    return [...namn].sort((a, b) => a.localeCompare(b, 'sv'))
  }, [tabs.value, rev])

  /*
   * Genomgången av alla öppna filer: vad Minnet känner igen var. Själva
   * städningen ligger under Städa (Tim, 2026-12-26); här ser man läget och
   * hoppar till filen.
   */
  const perFil = useMemo(
    () => (lage === 'pa' ? tabs.value.map((tab) => ({ tab, traff: matchaMinne(tab.frame, m) })) : []),
    [tabs.value, m, rev, lage],
  )

  const laddaNer = () => {
    const blob = new Blob([minnesfilstext()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'csv-verkstan-minne.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const lasFil = async (fil: File) => {
    const last = tolkaMinnesfil(await fil.text())
    if (last === null) {
      setFel(tf('{0} ser inte ut som en minnesfil.', fil.name))
      return
    }
    setFel(null)
    const n = laggTillMinne(last)
    notify(tf('Lästes in: {0} nya poster.', formatCount(n.rader + n.kolumner + n.platser + n.grupper + n.namn)))
  }

  const rubrik = (text: string, ny: string) => (
    <div class="stadgrupp__rubrik minne__rubrikrad">
      {text}
      <button class="lank stadgrupp__lank" onClick={() => setRedigerar(ny)}>
        {t('Lägg till…')}
      </button>
    </div>
  )

  const post = (id: string, innehall: ComponentChildren, taBort: () => void, extra?: string) => {
    const har = traff?.traffadePoster.has(id)
    return (
      <li key={id} class={`minne__post${har ? ' minne__post--traff' : ''}`}>
        <button class="minne__postvarden minne__postknapp" title={t('Ändra')} onClick={() => setRedigerar(id)}>
          {innehall}
        </button>
        {extra && <span class="minne__extra">{extra}</span>}
        {har && <span class="minne__traff">{t('finns i filen')}</span>}
        <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={taBort}>
          ✕
        </button>
      </li>
    )
  }

  const antalPoster = m.rader.length + m.kolumner.length + m.platser.length + m.grupper.length + m.namn.length

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={tomt ? t('Tomt än så länge.') : tf('{0} poster.', formatCount(antalPoster))}
      onStang={onStang}
      fot={{
        extra: [
          { etikett: t('Spara till fil'), kan: !tomt, kor: laddaNer },
          { etikett: t('Läs in fil…'), kor: () => filinput.current?.click() },
        ],
      }}
    >
      <input
        ref={filinput}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const fil = (e.currentTarget as HTMLInputElement).files?.[0]
          if (fil) void lasFil(fil)
          ;(e.currentTarget as HTMLInputElement).value = ''
        }}
      />
      <datalist id="minne-kolumnnamn">
        {kolumnnamn.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      {fel && <Notis ton="fara">{fel}</Notis>}

      <div class="falt">
        <span class="falt__etikett">{t('Minnet')}</span>
        <Val etikett={t('Minnet')} varden={LAGEN} valt={lage === 'pa' ? 'pa' : 'av'} onValj={(v) => sattMinneslage(v)} />
        <p class="falt__hjalp">
          {lage === 'pa'
            ? t('Efter en borttagning eller flytt finns Kom ihåg? i notisen. Det som matchar städas under Städa.')
            : t('Avstängt: inget föreslås och inget lärs in. Det som redan ligger här finns kvar.')}
        </p>
      </div>

      {lage === 'pa' && !tomt && tabs.value.length > 0 && (
        <section class="stadgrupp">
          <div class="stadgrupp__rubrik minne__rubrikrad">
            {t('I de öppna filerna')}
            <button class="lank stadgrupp__lank" onClick={onOppnaStada}>
              {t('Städa…')}
            </button>
          </div>
          <ul class="minne__lista">
            {perFil.map(({ tab, traff: tr }) => {
              const r = tr.rader.size
              const k = tr.kolumner.length
              const o = tr.ordning !== null
              const aktiv = tab.id === activeTabId.value
              const delar: string[] = []
              if (r > 0) delar.push(raderText(r))
              if (k > 0) delar.push(kolumnerText(k))
              if (o) delar.push(t('ordning'))
              return (
                <li key={tab.id} class={`minne__fil${delar.length > 0 ? ' minne__post--traff' : ''}${aktiv ? ' minne__fil--aktiv' : ''}`}>
                  <span class="minne__filnamn">{tab.frame.name}</span>
                  <span class="minne__filantal">{delar.length > 0 ? delar.join(', ') : t('inget')}</span>
                  {!aktiv && (
                    <button
                      class="lank"
                      onClick={() => {
                        activeTabId.value = tab.id
                      }}
                    >
                      {t('Visa')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {frame && saknade.length > 0 && (
        <section class="stadgrupp">
          <div class="stadgrupp__rubrik">{tf('Saknas i {0}', frame.name)}</div>
          <ul class="minne__lista">
            {saknade.map((namn) => (
              <li key={namn} class="minne__fil">
                <span class="minne__filnamn">
                  <span class="minne__parvarde">{namn}</span>
                </span>
                <label class="minne__annat">
                  <span>{t('Heter den något annat här?')}</span>
                  <select
                    value=""
                    onChange={(e) => {
                      const valt = (e.currentTarget as HTMLSelectElement).value
                      if (valt === '') return
                      laggTillNamnvariant(namn, valt)
                      notify(tf('{0} och {1} räknas nu som samma kolumn.', namn, valt))
                    }}
                  >
                    <option value="">{t('Välj kolumn…')}</option>
                    {frame.columns.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </li>
            ))}
          </ul>
          <p class="minne__text minne__text--tat">{t('Ett klick per ny namnvariant, sedan känns den igen överallt i Minnet.')}</p>
        </section>
      )}

      <section class="stadgrupp">
        {rubrik(t('Rader som ska bort'), 'ny-rad')}
        {redigerar === 'ny-rad' && (
          <Radredigerare
            varden={[{ namn: frame?.columns[0]?.name ?? '', varde: '' }]}
            onSpara={(varden) => {
              const n = laggTillRadminnen([varden])
              notify(n === 0 ? t('Det låg redan i Minnet.') : t('Raden ligger nu i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.rader.length === 0 && redigerar !== 'ny-rad' && (
          <p class="minne__text minne__text--tat">{t('Ta bort en rad och tryck Kom ihåg? i notisen, eller lägg till en här.')}</p>
        )}
        <ul class="minne__lista">
          {m.rader.map((r) =>
            redigerar === r.id ? (
              <li key={r.id}>
                <Radredigerare
                  varden={r.varden}
                  onSpara={(varden) => {
                    uppdateraRadminne(r.id, varden)
                    setRedigerar(null)
                  }}
                  onAvbryt={() => setRedigerar(null)}
                  onTaBort={() => {
                    taBortRadminne(r.id)
                    setRedigerar(null)
                  }}
                />
              </li>
            ) : (
              post(
                r.id,
                r.varden.map((v) => (
                  <span key={v.namn} class="minne__par">
                    <span class="minne__parnamn">{v.namn}</span>
                    <span class="minne__parvarde">{v.varde}</span>
                  </span>
                )),
                () => taBortRadminne(r.id),
              )
            ),
          )}
        </ul>
      </section>

      <section class="stadgrupp">
        {rubrik(t('Kolumner som ska bort'), 'ny-kolumn')}
        {redigerar === 'ny-kolumn' && (
          <Kolumnredigerare
            post={{ id: 'ny', namn: '' }}
            frame={frame}
            onSpara={(delta) => {
              const ny = laggTillKolumnminne(delta.namn ?? '', delta.prov)
              if (ny) {
                const skapad = minnet.value.kolumner[minnet.value.kolumner.length - 1]!
                uppdateraKolumnminne(skapad.id, { exakt: delta.exakt, kravProv: delta.kravProv })
              }
              notify(ny ? tf('Kolumnen ”{0}” ligger nu i Minnet.', (delta.namn ?? '').trim()) : t('Det låg redan i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.kolumner.length === 0 && redigerar !== 'ny-kolumn' && (
          <p class="minne__text minne__text--tat">{t('Ta bort en kolumn och tryck Kom ihåg? i notisen, eller lägg till ett namn här.')}</p>
        )}
        <ul class="minne__lista">
          {m.kolumner.map((k) =>
            redigerar === k.id ? (
              <li key={k.id}>
                <Kolumnredigerare
                  post={k}
                  frame={frame}
                  onSpara={(delta) => {
                    uppdateraKolumnminne(k.id, delta)
                    setRedigerar(null)
                  }}
                  onAvbryt={() => setRedigerar(null)}
                  onTaBort={() => {
                    taBortKolumnminne(k.id)
                    setRedigerar(null)
                  }}
                />
              </li>
            ) : (
              post(
                k.id,
                <span class="minne__parvarde">{k.namn}</span>,
                () => taBortKolumnminne(k.id),
                [k.exakt ? t('exakt namn') : null, k.kravProv ? t('innehåll kontrolleras') : null].filter(Boolean).join(' · ') || undefined,
              )
            ),
          )}
        </ul>
      </section>

      <section class="stadgrupp">
        {rubrik(t('Kolumnernas plats'), 'ny-plats')}
        {redigerar === 'ny-plats' && (
          <Platsredigerare
            namn=""
            plats={1}
            onSpara={(namn, plats) => {
              notify(laggTillPlatsminne(namn, plats) ? t('Platsen ligger nu i Minnet.') : t('Det låg redan i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.platser.length === 0 && redigerar !== 'ny-plats' && (
          <p class="minne__text minne__text--tat">{t('Flytta en kolumn och tryck Kom ihåg? i notisen, eller lägg till en plats här.')}</p>
        )}
        <ul class="minne__lista">
          {[...m.platser]
            .sort((a, b) => a.plats - b.plats)
            .map((p) =>
              redigerar === p.id ? (
                <li key={p.id}>
                  <Platsredigerare
                    namn={p.namn}
                    plats={p.plats}
                    onSpara={(namn, plats) => {
                      uppdateraPlatsminne(p.id, { namn, plats })
                      setRedigerar(null)
                    }}
                    onAvbryt={() => setRedigerar(null)}
                    onTaBort={() => {
                      taBortPlatsminne(p.id)
                      setRedigerar(null)
                    }}
                  />
                </li>
              ) : (
                post(
                  p.id,
                  <>
                    <span class="minne__platsnr">{formatCount(p.plats)}</span>
                    <span class="minne__parvarde">{p.namn}</span>
                  </>,
                  () => taBortPlatsminne(p.id),
                )
              ),
            )}
        </ul>
      </section>

      <section class="stadgrupp">
        {rubrik(t('Kolumner som hör ihop'), 'ny-grupp')}
        {redigerar === 'ny-grupp' && (
          <Gruppredigerare
            namn={['', '']}
            onSpara={(namn) => {
              notify(laggTillGruppminne(namn) ? t('Gruppen ligger nu i Minnet.') : t('Det låg redan i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.grupper.length === 0 && redigerar !== 'ny-grupp' && (
          <p class="minne__text minne__text--tat">{t('Kolumner som ska ligga intill varandra, i den ordningen, var de än hamnar.')}</p>
        )}
        <ul class="minne__lista">
          {m.grupper.map((g) =>
            redigerar === g.id ? (
              <li key={g.id}>
                <Gruppredigerare
                  namn={g.namn}
                  onSpara={(namn) => {
                    uppdateraGruppminne(g.id, namn)
                    setRedigerar(null)
                  }}
                  onAvbryt={() => setRedigerar(null)}
                  onTaBort={() => {
                    taBortGruppminne(g.id)
                    setRedigerar(null)
                  }}
                />
              </li>
            ) : (
              post(g.id, <span class="minne__parvarde">{g.namn.join(' + ')}</span>, () => taBortGruppminne(g.id))
            ),
          )}
        </ul>
      </section>

      <section class="stadgrupp">
        {rubrik(t('Namn som betyder samma sak'), 'ny-namn')}
        {redigerar === 'ny-namn' && (
          <Gruppredigerare
            namn={['', '']}
            onSpara={(namn) => {
              const [a, ...rest] = namn.map((x) => x.trim()).filter((x) => x !== '')
              let ny = false
              for (const b of rest) if (laggTillNamnvariant(a!, b)) ny = true
              notify(ny ? t('Namnen räknas nu som samma kolumn.') : t('Det låg redan i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.namn.length === 0 && redigerar !== 'ny-namn' && (
          <p class="minne__text minne__text--tat">{t('Samma kolumn kan heta olika i olika filer: username, Användarnamn, SamAccountName. Här står vilka namn som är samma sak.')}</p>
        )}
        <ul class="minne__lista">
          {m.namn.map((g) =>
            redigerar === g.id ? (
              <li key={g.id}>
                <Gruppredigerare
                  namn={g.varianter}
                  onSpara={(namn) => {
                    uppdateraNamngrupp(g.id, namn)
                    setRedigerar(null)
                  }}
                  onAvbryt={() => setRedigerar(null)}
                  onTaBort={() => {
                    taBortNamngrupp(g.id)
                    setRedigerar(null)
                  }}
                />
              </li>
            ) : (
              post(g.id, <span class="minne__parvarde">{g.varianter.join(' = ')}</span>, () => taBortNamngrupp(g.id))
            ),
          )}
        </ul>
      </section>

      {!tomt && (
        <p class="minne__text">
          <button
            class="lank lank--fara"
            onClick={() => {
              glomMinnet()
              notify(t('Minnet är tömt.'))
            }}
          >
            {t('Töm Minnet')}
          </button>
        </p>
      )}
    </Verktygsyta>
  )
}

/* ---------- Redigerarna ---------- */

/** Knapparna längst ned i en redigerare. */
function Redigerarfot(props: { kan: boolean; onSpara: () => void; onAvbryt: () => void; onTaBort?: () => void; vanster?: ComponentChildren }) {
  return (
    <div class="minne__redigerarfot">
      {props.vanster}
      <span class="minne__redigerarmellan" />
      {props.onTaBort && (
        <button class="lank lank--fara" onClick={props.onTaBort}>
          {t('Glöm')}
        </button>
      )}
      <button class="knapp knapp--liten" onClick={props.onAvbryt}>
        {t('Avbryt')}
      </button>
      <button class="knapp knapp--liten knapp--primar" disabled={!props.kan} onClick={props.onSpara}>
        {t('Spara')}
      </button>
    </div>
  )
}

/** Tangenterna som alla redigerare delar: Enter sparar, Escape avbryter. */
const tangenter = (kan: boolean, spara: () => void, avbryt: () => void) => (e: KeyboardEvent) => {
  if (e.key === 'Enter' && kan) spara()
  if (e.key === 'Escape') avbryt()
}

/** En rad i Minnet: par av kolumnnamn och värde, så många man vill. */
function Radredigerare(props: { varden: Par[]; onSpara: (varden: Par[]) => void; onAvbryt: () => void; onTaBort?: () => void }) {
  const [par, setPar] = useState<Par[]>(props.varden.length > 0 ? props.varden : [{ namn: '', varde: '' }])
  const satt = (i: number, delta: Partial<Par>) => setPar((p) => p.map((x, j) => (j === i ? { ...x, ...delta } : x)))
  const kan = par.some((p) => p.namn.trim() !== '' && p.varde.trim() !== '')
  const spara = () => props.onSpara(par)
  return (
    <div class="minne__redigerare">
      {par.map((p, i) => (
        <div class="minne__parrad" key={i}>
          <input list="minne-kolumnnamn" placeholder={t('Kolumn')} aria-label={t('Kolumn')} value={p.namn} onInput={(e) => satt(i, { namn: (e.currentTarget as HTMLInputElement).value })} />
          <input placeholder={t('Värde')} aria-label={t('Värde')} value={p.varde} onInput={(e) => satt(i, { varde: (e.currentTarget as HTMLInputElement).value })} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
          <button class="minne__bort" title={t('Ta bort värdet')} aria-label={t('Ta bort värdet')} disabled={par.length === 1} onClick={() => setPar((x) => x.filter((_, j) => j !== i))}>
            ✕
          </button>
        </div>
      ))}
      <Redigerarfot
        kan={kan}
        onSpara={spara}
        onAvbryt={props.onAvbryt}
        onTaBort={props.onTaBort}
        vanster={
          <button class="lank" onClick={() => setPar((x) => [...x, { namn: '', varde: '' }])}>
            {t('+ Ett värde till')}
          </button>
        }
      />
      <p class="minne__text minne__text--tat">{t('Raden känns igen när något av värdena står under sin kolumn.')}</p>
    </div>
  )
}

/** En kolumn som ska bort: namnet, hur noga namnet ska stämma, och den utökade kontrollen. */
function Kolumnredigerare(props: {
  post: Kolumnminne
  frame: Frame | null
  onSpara: (delta: Partial<Omit<Kolumnminne, 'id'>>) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const [namn, setNamn] = useState(props.post.namn)
  const [exakt, setExakt] = useState(props.post.exakt === true)
  const [kravProv, setKravProv] = useState(props.post.kravProv === true)
  const [prov, setProv] = useState(props.post.prov)
  const kan = namn.trim() !== '' && (!kravProv || prov !== undefined)
  const spara = () => props.onSpara({ namn, exakt, kravProv, prov })
  // Kolumnen i den öppna filen med det här namnet: den man kan ta ett prov på.
  const iFilen = props.frame?.columns.find((c) => (exakt ? c.name === namn.trim() : c.name.trim().toLowerCase() === namn.trim().toLowerCase()))
  const slag = (typ: string) => t(SLAG[typ] ?? 'text')
  return (
    <div class="minne__redigerare">
      <div class="minne__parrad minne__parrad--en">
        <input list="minne-kolumnnamn" placeholder={t('Kolumnens namn')} aria-label={t('Kolumnens namn')} value={namn} onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
      </div>
      <div class="falt falt--tat">
        <span class="falt__etikett">{t('Namnet')}</span>
        <Val
          etikett={t('Namnet')}
          varden={[
            { varde: 'ungefar', etikett: t('Ungefär'), titel: t('Skiftläge och blanksteg spelar ingen roll.') },
            { varde: 'exakt', etikett: t('Exakt'), titel: t('Måste stavas precis så här.') },
          ]}
          valt={exakt ? 'exakt' : 'ungefar'}
          onValj={(v) => setExakt(v === 'exakt')}
        />
      </div>
      <label class="minne__kryss">
        <input type="checkbox" checked={kravProv} onChange={(e) => setKravProv((e.currentTarget as HTMLInputElement).checked)} />
        <span>
          <b>{t('Utökad kontroll: innehållet ska likna provet')}</b>
          <span class="minne__kryss-text">
            {prov
              ? tf('Provet: {0}, {1} olika värden. Minst en tiondel av filens värden ska finnas bland dem.', slag(prov.typ), formatCount(prov.varden.length))
              : t('Inget prov sparat. Ta ett från den öppna filen, så sparas typen och upp till femtio värden.')}
          </span>
        </span>
      </label>
      {iFilen && (
        <button
          class="lank minne__provknapp"
          onClick={() => {
            setProv(taProv(iFilen))
            setKravProv(true)
          }}
        >
          {tf('Ta prov från {0} i {1}', iFilen.name, props.frame!.name)}
        </button>
      )}
      {kravProv && prov && iFilen && (
        <p class="minne__text minne__text--tat">
          {innehallsprofil(iFilen).ifyllda === 0 ? '' : provStammerText(iFilen, prov)}
        </p>
      )}
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} />
    </div>
  )
}

const SLAG: Record<string, string> = { text: 'text', number: 'tal', date: 'datum', email: 'e-post', bool: 'ja/nej', empty: 'tomt' }

function provStammerText(col: Column, prov: Kolumnprov): string {
  return provStammer(col, prov) ? tf('Innehållet i {0} liknar provet.', col.name) : tf('Innehållet i {0} liknar inte provet: kolumnen skulle inte föreslås.', col.name)
}

/** En kolumn på en plats. */
function Platsredigerare(props: { namn: string; plats: number; onSpara: (namn: string, plats: number) => void; onAvbryt: () => void; onTaBort?: () => void }) {
  const [namn, setNamn] = useState(props.namn)
  const [plats, setPlats] = useState(String(props.plats))
  const n = Number.parseInt(plats, 10)
  const kan = namn.trim() !== '' && Number.isFinite(n) && n >= 1
  const spara = () => props.onSpara(namn, n)
  return (
    <div class="minne__redigerare">
      <div class="minne__parrad minne__parrad--plats">
        <input list="minne-kolumnnamn" placeholder={t('Kolumnens namn')} aria-label={t('Kolumnens namn')} value={namn} onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
        <label class="minne__platsfalt">
          <span>{t('Plats')}</span>
          <input type="number" min={1} aria-label={t('Plats')} value={plats} onInput={(e) => setPlats((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
        </label>
      </div>
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} />
    </div>
  )
}

/** Kolumner som hör ihop, i ordning. */
function Gruppredigerare(props: { namn: string[]; onSpara: (namn: string[]) => void; onAvbryt: () => void; onTaBort?: () => void }) {
  const [namn, setNamn] = useState<string[]>(props.namn.length >= 2 ? props.namn : [...props.namn, '', ''].slice(0, 2))
  const satt = (i: number, v: string) => setNamn((x) => x.map((y, j) => (j === i ? v : y)))
  const kan = namn.filter((x) => x.trim() !== '').length >= 2
  const spara = () => props.onSpara(namn)
  return (
    <div class="minne__redigerare">
      {namn.map((x, i) => (
        <div class="minne__parrad minne__parrad--grupp" key={i}>
          <span class="minne__platsnr">{formatCount(i + 1)}</span>
          <input list="minne-kolumnnamn" placeholder={t('Kolumnens namn')} aria-label={t('Kolumnens namn')} value={x} onInput={(e) => satt(i, (e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
          <button class="minne__bort" title={t('Ta bort')} aria-label={t('Ta bort')} disabled={namn.length <= 2} onClick={() => setNamn((y) => y.filter((_, j) => j !== i))}>
            ✕
          </button>
        </div>
      ))}
      <Redigerarfot
        kan={kan}
        onSpara={spara}
        onAvbryt={props.onAvbryt}
        onTaBort={props.onTaBort}
        vanster={
          <button class="lank" onClick={() => setNamn((x) => [...x, ''])}>
            {t('+ En kolumn till')}
          </button>
        }
      />
    </div>
  )
}
