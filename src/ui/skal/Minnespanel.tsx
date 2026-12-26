import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { Frame } from '../../core/types.js'
import { formatCount } from '../../core/locale/sv.js'
import {
  glomMinnet,
  laggTillKolumnminne,
  laggTillMinne,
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
  tolkaMinnesfil,
  uppdateraKolumnminne,
  uppdateraRadminne,
  type Minnesforslag,
  type Minnestraff,
} from '../../state/minne.js'
import { activeTabId, notify, tabs, undo, type Tab } from '../../state/store.js'
import { Notis, Val } from '../parts.jsx'
import { filer as filerText, kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { stadaUrMinnet } from './minne.js'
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
export function Minnespanel({ frame, rev, onStang }: { frame: Frame | null; rev: number; onStang: () => void }) {
  const lage = minneslage.value
  const forslag = minnesforslag.value

  const klar = () => {
    minnesforslag.value = null
    onStang()
  }

  if (lage !== 'pa' && forslag) return <Fraga forslag={forslag} onStang={klar} />
  if (forslag?.typ === 'rader') return <KomIhagRader forslag={forslag} onStang={klar} />
  return <Oversikt frame={frame} rev={rev} onStang={klar} />
}

/* ---------- Frågan ---------- */

function Fraga({ forslag, onStang }: { forslag: Minnesforslag; onStang: () => void }) {
  const slaPa = () => {
    sattMinneslage('pa')
    if (forslag.typ === 'kolumn') {
      laggTillKolumnminne(forslag.namn)
      notify(tf('Kolumnen ”{0}” ligger nu i Minnet.', forslag.namn))
      onStang()
    }
    // Rader: panelen ritas om som förslaget, nu när Minnet är på.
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

/* ---------- Översikten ---------- */

const LAGEN = [
  { varde: 'pa', etikett: 'På' },
  { varde: 'av', etikett: 'Av' },
] as const

type Par = { namn: string; varde: string }

function Oversikt({ frame, rev, onStang }: { frame: Frame | null; rev: number; onStang: () => void }) {
  const m = minnet.value
  const lage = minneslage.value
  const filinput = useRef<HTMLInputElement>(null)
  const [fel, setFel] = useState<string | null>(null)
  /** Posten som redigeras: ett id, `'ny-rad'`, `'ny-kolumn'` eller inget. */
  const [redigerar, setRedigerar] = useState<string | null>(null)
  const traff = frame && lage === 'pa' ? minnestraffFor(frame, rev) : null
  const tomt = m.rader.length === 0 && m.kolumner.length === 0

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
   * Genomgången av alla öppna filer. Räknas när panelen står uppe och
   * något ändrats; filerna är små nog för att räkna alla på en gång.
   */
  const perFil = useMemo(
    () => (lage === 'pa' ? tabs.value.map((tab) => ({ tab, traff: matchaMinne(tab.frame, m) })) : []),
    [tabs.value, m, rev, lage],
  )
  const medTraff = perFil.filter((p) => p.traff.rader.size > 0 || p.traff.kolumner.length > 0)

  const stadaFil = (tab: Tab, traff: Minnestraff) => {
    const delar = stadaUrMinnet(tab, traff)
    if (delar.length > 0)
      notify(`${tab.frame.name}: ${delar.join(', ')}.`, { atgard: { etikett: t('Ångra'), kor: () => undo(tab) } })
  }
  const stadaAlla = () => {
    let n = 0
    for (const { tab, traff } of medTraff) if (stadaUrMinnet(tab, traff).length > 0) n += 1
    notify(tf('Städat ur Minnet i {0}. Ångra i varje fil för sig.', filerText(n)))
  }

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
    notify(tf('Lästes in: {0} rader och {1} kolumner var nya.', formatCount(n.rader), formatCount(n.kolumner)))
  }

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={
        tomt
          ? t('Tomt än så länge.')
          : tf('{0} rader och {1} kolumner.', formatCount(m.rader.length), formatCount(m.kolumner.length))
      }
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
        <Val
          etikett={t('Minnet')}
          varden={LAGEN}
          valt={lage === 'pa' ? 'pa' : 'av'}
          onValj={(v) => sattMinneslage(v)}
        />
        <p class="falt__hjalp">
          {lage === 'pa'
            ? t('Efter en borttagning finns Kom ihåg? i notisen. Det som matchar visas överst i Städa.')
            : t('Avstängt: inget föreslås och inget lärs in. Det som redan ligger här finns kvar.')}
        </p>
      </div>

      {lage === 'pa' && !tomt && tabs.value.length > 0 && (
        <section class="stadgrupp">
          <div class="stadgrupp__rubrik minne__rubrikrad">
            {t('I de öppna filerna')}
            {medTraff.length > 1 && (
              <button class="lank stadgrupp__lank" onClick={stadaAlla}>
                {tf('Städa i alla {0}', filerText(medTraff.length))}
              </button>
            )}
          </div>
          <ul class="minne__lista">
            {perFil.map(({ tab, traff }) => {
              const r = traff.rader.size
              const k = traff.kolumner.length
              const aktiv = tab.id === activeTabId.value
              const delar: string[] = []
              if (r > 0) delar.push(raderText(r))
              if (k > 0) delar.push(kolumnerText(k))
              return (
                <li key={tab.id} class={`minne__fil${r + k > 0 ? ' minne__post--traff' : ''}${aktiv ? ' minne__fil--aktiv' : ''}`}>
                  <span class="minne__filnamn">{tab.frame.name}</span>
                  <span class="minne__filantal">{delar.length > 0 ? delar.join(` ${t('och')} `) : t('inget')}</span>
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
                  {r + k > 0 && (
                    <button class="knapp knapp--liten" onClick={() => stadaFil(tab, traff)}>
                      {t('Städa')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section class="stadgrupp">
        <div class="stadgrupp__rubrik minne__rubrikrad">
          {t('Rader som ska bort')}
          <button class="lank stadgrupp__lank" onClick={() => setRedigerar('ny-rad')}>
            {t('Lägg till…')}
          </button>
        </div>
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
          <p class="minne__text minne__text--tat">
            {t('Ta bort en rad och tryck Kom ihåg? i notisen, eller lägg till en här.')}
          </p>
        )}
        <ul class="minne__lista">
          {m.rader.map((r) => {
            const har = traff?.traffadePoster.has(r.id)
            if (redigerar === r.id)
              return (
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
              )
            return (
              <li key={r.id} class={`minne__post${har ? ' minne__post--traff' : ''}`}>
                <button class="minne__postvarden minne__postknapp" title={t('Ändra')} onClick={() => setRedigerar(r.id)}>
                  {r.varden.map((v) => (
                    <span key={v.namn} class="minne__par">
                      <span class="minne__parnamn">{v.namn}</span>
                      <span class="minne__parvarde">{v.varde}</span>
                    </span>
                  ))}
                </button>
                {har && <span class="minne__traff">{t('finns i filen')}</span>}
                <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={() => taBortRadminne(r.id)}>
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section class="stadgrupp">
        <div class="stadgrupp__rubrik minne__rubrikrad">
          {t('Kolumner som ska bort')}
          <button class="lank stadgrupp__lank" onClick={() => setRedigerar('ny-kolumn')}>
            {t('Lägg till…')}
          </button>
        </div>
        {redigerar === 'ny-kolumn' && (
          <Namnredigerare
            namn=""
            onSpara={(namn) => {
              notify(laggTillKolumnminne(namn) ? tf('Kolumnen ”{0}” ligger nu i Minnet.', namn.trim()) : t('Det låg redan i Minnet.'))
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
          />
        )}
        {m.kolumner.length === 0 && redigerar !== 'ny-kolumn' && (
          <p class="minne__text minne__text--tat">
            {t('Ta bort en kolumn och tryck Kom ihåg? i notisen, eller lägg till ett namn här.')}
          </p>
        )}
        <ul class="minne__lista">
          {m.kolumner.map((k) => {
            const har = traff?.traffadePoster.has(k.id)
            if (redigerar === k.id)
              return (
                <li key={k.id}>
                  <Namnredigerare
                    namn={k.namn}
                    onSpara={(namn) => {
                      uppdateraKolumnminne(k.id, namn)
                      setRedigerar(null)
                    }}
                    onAvbryt={() => setRedigerar(null)}
                  />
                </li>
              )
            return (
              <li key={k.id} class={`minne__post${har ? ' minne__post--traff' : ''}`}>
                <button class="minne__postvarden minne__postknapp" title={t('Ändra')} onClick={() => setRedigerar(k.id)}>
                  <span class="minne__parvarde">{k.namn}</span>
                </button>
                {har && <span class="minne__traff">{t('finns i filen')}</span>}
                <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={() => taBortKolumnminne(k.id)}>
                  ✕
                </button>
              </li>
            )
          })}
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

/** En rad i Minnet: par av kolumnnamn och värde, så många man vill. */
function Radredigerare(props: {
  varden: Par[]
  onSpara: (varden: Par[]) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const [par, setPar] = useState<Par[]>(props.varden.length > 0 ? props.varden : [{ namn: '', varde: '' }])
  const satt = (i: number, delta: Partial<Par>) => setPar((p) => p.map((x, j) => (j === i ? { ...x, ...delta } : x)))
  const kan = par.some((p) => p.namn.trim() !== '' && p.varde.trim() !== '')
  return (
    <div class="minne__redigerare">
      {par.map((p, i) => (
        <div class="minne__parrad" key={i}>
          <input
            list="minne-kolumnnamn"
            placeholder={t('Kolumn')}
            aria-label={t('Kolumn')}
            value={p.namn}
            onInput={(e) => satt(i, { namn: (e.currentTarget as HTMLInputElement).value })}
          />
          <input
            placeholder={t('Värde')}
            aria-label={t('Värde')}
            value={p.varde}
            onInput={(e) => satt(i, { varde: (e.currentTarget as HTMLInputElement).value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && kan) props.onSpara(par)
              if (e.key === 'Escape') props.onAvbryt()
            }}
          />
          <button
            class="minne__bort"
            title={t('Ta bort värdet')}
            aria-label={t('Ta bort värdet')}
            disabled={par.length === 1}
            onClick={() => setPar((x) => x.filter((_, j) => j !== i))}
          >
            ✕
          </button>
        </div>
      ))}
      <div class="minne__redigerarfot">
        <button class="lank" onClick={() => setPar((x) => [...x, { namn: '', varde: '' }])}>
          {t('+ Ett värde till')}
        </button>
        <span class="minne__redigerarmellan" />
        {props.onTaBort && (
          <button class="lank lank--fara" onClick={props.onTaBort}>
            {t('Glöm')}
          </button>
        )}
        <button class="knapp knapp--liten" onClick={props.onAvbryt}>
          {t('Avbryt')}
        </button>
        <button class="knapp knapp--liten knapp--primar" disabled={!kan} onClick={() => props.onSpara(par)}>
          {t('Spara')}
        </button>
      </div>
      <p class="minne__text minne__text--tat">
        {t('Raden känns igen när något av värdena står under sin kolumn.')}
      </p>
    </div>
  )
}

/** Ett kolumnnamn i Minnet. */
function Namnredigerare(props: { namn: string; onSpara: (namn: string) => void; onAvbryt: () => void }) {
  const [namn, setNamn] = useState(props.namn)
  const kan = namn.trim() !== ''
  return (
    <div class="minne__redigerare">
      <div class="minne__parrad minne__parrad--en">
        <input
          list="minne-kolumnnamn"
          placeholder={t('Kolumnens namn')}
          aria-label={t('Kolumnens namn')}
          value={namn}
          onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && kan) props.onSpara(namn)
            if (e.key === 'Escape') props.onAvbryt()
          }}
        />
      </div>
      <div class="minne__redigerarfot">
        <span class="minne__redigerarmellan" />
        <button class="knapp knapp--liten" onClick={props.onAvbryt}>
          {t('Avbryt')}
        </button>
        <button class="knapp knapp--liten knapp--primar" disabled={!kan} onClick={() => props.onSpara(namn)}>
          {t('Spara')}
        </button>
      </div>
    </div>
  )
}
