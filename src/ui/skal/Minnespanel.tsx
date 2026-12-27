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
  laggTillNamnbyte,
  uppdateraNamnbyte,
  taBortNamnbyte,
  type Namnbyte,
  laggTillPlatsminne,
  laggTillRadminnen,
  laggTillVerktygsregel,
  matchaMinne,
  minneslage,
  minnen,
  aktivtMinneId,
  aktivtMinne,
  valjMinne,
  nyttMinne,
  dopOmMinne,
  taBortMinne,
  kopieraMinne,
  kolumnMedNamn,
  sorteringFor,
  filterFor,
  taBortSortering,
  taBortFilter,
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
  taBortVerktygsregel,
  taProv,
  tolkaMinnesfil,
  uppdateraGruppminne,
  uppdateraKolumnminne,
  uppdateraNamngrupp,
  uppdateraPlatsminne,
  uppdateraRadminne,
  uppdateraVerktygsregel,
  provStammer,
  type Kolumnminne,
  type Kolumnprov,
  type Minnesforslag,
  type Verktygsregel,
  filandel,
  filprofil,
  FILANDEL,
  type Radminne,
} from '../../state/minne.js'
import { beskrivSteg, type Profilsteg } from '../../core/ops/profil.js'
import { MALFORMAT, STANDARDVAL as DATUMVAL, type Malformat } from '../../core/ops/dates.js'
import { TALFORMAT, type Talformat } from '../../core/ops/numbers.js'
import { TELEFONFORMAT, type Telefonformat } from '../../core/ops/phone.js'
import { STADNINGAR } from '../../core/ops/clean.js'
import { operatorpost } from '../../core/ops/filter.js'
import type { ColumnType } from '../../core/types.js'
import { activeTabId, notify, sattFilter, tabs } from '../../state/store.js'
import type { Filterregel } from '../../core/ops/filter.js'
import { korNyaAutomatiska } from './minne.js'

/** Fliken som visar filen, för *Kör nu i filen*. */
function tabFor(frame: Frame | null): Tab | undefined {
  return frame ? tabs.value.find((x) => x.frame === frame) : undefined
}

const VARDEVAL = [
  { varde: 'nagot', etikett: 'Något av värdena' },
  { varde: 'alla', etikett: 'Alla på samma rad' },
] as const
import { korRegelNu, plockare } from './minne.js'
import type { Tab } from '../../state/store.js'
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
  if (forslag?.typ === 'verktyg') return <KomIhagVerktyg forslag={forslag} onStang={klar} />
  if (forslag?.typ === 'namnbyte') return <KomIhagNamnbyte forslag={forslag} onStang={klar} />
  return <Oversikt frame={frame} rev={rev} onStang={klar} onOppnaStada={onOppnaStada} />
}

/* ---------- Frågan ---------- */

function Fraga({ forslag, onStang }: { forslag: Minnesforslag; onStang: () => void }) {
  const slaPa = () => {
    sattMinneslage('pa')
    if (forslag.typ === 'kolumn') {
      laggTillKolumnminne(forslag.namn, forslag.prov, forslag.fil)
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
            : forslag.typ === 'verktyg'
              ? t('Med Minnet på kan CSV-verkstan komma ihåg verktyget du just körde, och köra det igen i nästa fil som har kolumnen: automatiskt, eller som förslag under Städa.')
              : forslag.typ === 'namnbyte'
                ? tf('Med Minnet på kan CSV-verkstan komma ihåg att ”{0}” ska heta ”{1}”, och byta namnet i nästa fil som har kolumnen: automatiskt, eller som förslag under Städa.', forslag.fran, forslag.till)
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

  const [alla, setAlla] = useState(false)
  const lagg = () => {
    const n = laggTillRadminnen(
      forslag.rader.map((rad) => forslag.kolumner.filter((k) => valda.has(k)).map((namn) => ({ namn, varde: rad[namn] ?? '' }))),
      alla && valda.size > 1,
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
      {valda.size > 1 && (
        <div class="falt falt--tat">
          <span class="falt__etikett">{t('Känns igen när')}</span>
          <Val etikett={t('Känns igen när')} varden={VARDEVAL.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={alla ? 'alla' : 'nagot'} onValj={(v) => setAlla(v === 'alla')} />
        </div>
      )}
      <p class="minne__text">
        {alla && valda.size > 1
          ? t('Raden räknas som samma bara när alla de ikryssade värdena står på en och samma rad. Skiftläge och blanksteg spelar ingen roll.')
          : t('Raden räknas som samma när något av de ikryssade värdena stämmer. Skiftläge och blanksteg spelar ingen roll.')}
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

/* ---------- Förslaget: verktyg ---------- */

const LAGEN_VERKTYG = [
  { varde: 'foresla', etikett: 'Föreslå under Städa' },
  { varde: 'auto', etikett: 'Gör det automatiskt' },
] as const

function KomIhagVerktyg({ forslag, onStang }: { forslag: Extract<Minnesforslag, { typ: 'verktyg' }>; onStang: () => void }) {
  const [lage, setLage] = useState<Verktygsregel['lage']>('foresla')
  const [steg, setSteg] = useState<Profilsteg[]>(forslag.steg)
  const lagg = () => {
    let n = 0
    for (const x of steg) if (laggTillVerktygsregel(x, lage)) n += 1
    notify(n === 0 ? t('Det låg redan i Minnet.') : lage === 'auto' ? t('Ligger nu i Minnet och körs automatiskt i nästa fil.') : t('Ligger nu i Minnet och föreslås under Städa.'))
    onStang()
  }
  return (
    <Verktygsyta
      yta="panel"
      titel={steg.length === 1 ? t('Kom ihåg verktyget') : tf('Kom ihåg {0} verktyg', formatCount(steg.length))}
      underrubrik={t('Nästa fil som har kolumnen får samma behandling.')}
      onStang={onStang}
      fot={{ primar: { etikett: t('Lägg i Minnet'), kor: lagg } }}
    >
      <ul class="minne__lista">
        {steg.map((x, i) => (
          <li key={i} class="minne__post">
            <span class="minne__postvarden">
              <span class="minne__mening">{beskrivSteg(x)}</span>
            </span>
          </li>
        ))}
      </ul>
      <Resultatval steg={steg} onSteg={setSteg} />
      <div class="falt">
        <span class="falt__etikett">{t('När')}</span>
        <Val etikett={t('När')} varden={LAGEN_VERKTYG.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={lage} onValj={setLage} />
        <p class="falt__hjalp">
          {lage === 'auto'
            ? t('Körs så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.')
            : t('Står som ett förkryssat kort i Städa. Inget ändras förrän du trycker Städa.')}
        </p>
      </div>
    </Verktygsyta>
  )
}

/**
 * Skriv över eller egen kolumn, för de steg som kan båda. I dag är det
 * datumsteget; övriga verktyg gör som de gjorde när de kördes.
 */
function Resultatval({ steg, onSteg }: { steg: Profilsteg[]; onSteg: (s: Profilsteg[]) => void }) {
  const i = steg.findIndex((x) => x.typ === 'datum')
  const d = steg[i]
  if (!d || d.typ !== 'datum') return null
  const kolumn = Array.isArray(d.kolumn) ? d.kolumn[0]! : d.kolumn
  const satt = (nyKolumn: string | undefined) => {
    const kopia = { ...d }
    if (nyKolumn === undefined) delete (kopia as { nyKolumn?: string }).nyKolumn
    else kopia.nyKolumn = nyKolumn
    onSteg(steg.map((x, j) => (j === i ? kopia : x)))
  }
  return (
    <div class="falt">
      <span class="falt__etikett">{t('Resultatet')}</span>
      <Val
        etikett={t('Resultatet')}
        varden={[
          { varde: 'over', etikett: t('Skriv över') },
          { varde: 'ny', etikett: t('Egen kolumn') },
        ]}
        valt={d.nyKolumn === undefined ? 'over' : 'ny'}
        onValj={(v) => satt(v === 'over' ? undefined : d.nyKolumn ?? `${kolumn} (datum)`)}
      />
      {d.nyKolumn !== undefined && (
        <div class="minne__parrad minne__parrad--en">
          <input aria-label={t('Namn på den nya kolumnen')} value={d.nyKolumn} onInput={(e) => satt((e.currentTarget as HTMLInputElement).value)} />
        </div>
      )}
    </div>
  )
}

/* ---------- Förslaget: namnbyte ---------- */

function KomIhagNamnbyte({ forslag, onStang }: { forslag: Extract<Minnesforslag, { typ: 'namnbyte' }>; onStang: () => void }) {
  const [lage, setLage] = useState<Namnbyte['lage']>('auto')
  const lagg = () => {
    const ny = laggTillNamnbyte([forslag.fran], forslag.till, lage)
    notify(!ny ? t('Det låg redan i Minnet.') : lage === 'auto' ? t('Ligger nu i Minnet och byts automatiskt i nästa fil.') : t('Ligger nu i Minnet och föreslås under Städa.'))
    onStang()
  }
  return (
    <Verktygsyta
      yta="panel"
      titel={t('Kom ihåg namnbytet')}
      underrubrik={t('Nästa fil som har kolumnen får det nya namnet.')}
      onStang={onStang}
      fot={{ primar: { etikett: t('Lägg i Minnet'), kor: lagg } }}
    >
      <p class="minne__mening minne__mening--rubrik">
        <b>{forslag.fran}</b> → <b>{forslag.till}</b>
      </p>
      <div class="falt">
        <span class="falt__etikett">{t('När')}</span>
        <Val etikett={t('När')} varden={LAGEN_VERKTYG.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={lage} onValj={setLage} />
        <p class="falt__hjalp">
          {lage === 'auto'
            ? t('Byts så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.')
            : t('Står som ett förkryssat kort i Städa. Inget ändras förrän du trycker Städa.')}
        </p>
      </div>
      <p class="minne__text minne__text--tat">{t('Det gamla och det nya namnet räknas sedan som samma kolumn i alla regler i Minnet.')}</p>
    </Verktygsyta>
  )
}

/* ---------- Översikten ---------- */

const LAGEN = [
  { varde: 'pa', etikett: 'På' },
  { varde: 'av', etikett: 'Av' },
] as const

type Par = { namn: string; varde: string }
type Sort = 'alla' | 'rader' | 'kolumner' | 'plats' | 'verktyg' | 'snabb' | 'namn'
const SORTER: { varde: Sort; etikett: string }[] = [
  { varde: 'alla', etikett: 'Alla' },
  { varde: 'rader', etikett: 'Rader' },
  { varde: 'kolumner', etikett: 'Kolumner' },
  { varde: 'plats', etikett: 'Plats' },
  { varde: 'verktyg', etikett: 'Verktyg' },
  { varde: 'snabb', etikett: 'Snabbval' },
  { varde: 'namn', etikett: 'Namn' },
]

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
  /** Posten som redigeras: ett id, `'ny-rad'`, `'ny-kolumn'`, `'ny-plats'`, `'ny-grupp'`, `'ny-namn'` eller inget. */
  const [redigerar, setRedigerar] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('alla')
  const traff = frame && lage === 'pa' ? minnestraffFor(frame, rev) : null
  const antalPoster =
    m.rader.length + m.kolumner.length + m.platser.length + m.grupper.length + m.namn.length + m.namnbyten.length + m.verktyg.length + m.sorteringar.length + m.filter.length
  const tomt = antalPoster === 0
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
    notify(tf('Lästes in: {0} nya poster.', formatCount(n.rader + n.kolumner + n.platser + n.grupper + n.namn + n.verktyg + n.snabb)))
  }

  // Redigeraren för en befintlig verktygs- eller kolumnregel står ovanför
  // listan, så filtren går att byta medan den är öppen.
  const redigeradVerktyg = m.verktyg.find((v) => v.id === redigerar)
  const redigeradKolumn = m.kolumner.find((k) => k.id === redigerar)

  /** Ett kort i regellistan: sorten, meningen, läget och en knapp att glömma. */
  const regel = (
    id: string,
    sortnamn: string,
    mening: ComponentChildren,
    taBort: () => void,
    markering?: string,
    kanAndras = true,
    extra?: ComponentChildren,
  ) => {
    const har = traff?.traffadePoster.has(id)
    const inre = (
      <>
        <span class="minne__sort">{sortnamn}</span>
        <span class="minne__mening">{mening}</span>
        <span class="minne__marken">
          {markering && <span class="minne__extra">{markering}</span>}
          {har && <span class="minne__traff">{t('finns i filen')}</span>}
        </span>
      </>
    )
    return (
      <li key={id} class={`minne__regel${har ? ' minne__post--traff' : ''}`}>
        {kanAndras ? (
          <button class="minne__regelknapp" title={t('Ändra')} onClick={() => setRedigerar(id)}>
            {inre}
          </button>
        ) : (
          <span class="minne__regelknapp minne__regelknapp--stilla" title={t('Ändras i Sortera- eller Filter-panelen: spara om den där och ta bort den här.')}>
            {inre}
          </span>
        )}
        {extra}
        <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={taBort}>
          ✕
        </button>
      </li>
    )
  }
  /*
   * "Visa raderna": filtrerar filen till raderna som en radregel träffar,
   * via Filter-panelens vanliga filter, så att det syns var de är och går
   * att stänga av på samma ställe som alla andra filter.
   */
  const visaRaderna = (r: Radminne) => {
    const tab = tabFor(frame)
    if (!tab || !frame) return
    const regler: Filterregel[] = r.varden.flatMap((v, i) => {
      const col = kolumnMedNamn(frame, v.namn)
      return col ? [{ id: `${r.id}-${i}`, colId: col.id, operator: 'iLista' as const, varde: v.varde, varden: [v.varde] }] : []
    })
    if (regler.length === 0) return
    sattFilter(tab, { regler, koppling: r.alla ? 'alla' : 'nagon' })
    notify(t('Filtret visar raderna ur Minnet. Töm det i Filter-panelen när du är klar.'))
  }

  const visa = (x: Sort) => sort === 'alla' || sort === x
  const eller = ` ${t('eller')} `

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={`${aktivtMinne().namn} · ${tomt ? t('tomt än så länge') : antalPoster === 1 ? t('1 regel') : tf('{0} regler', formatCount(antalPoster))}`}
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

      <div class="minne__topp">
        <Minnesvaljare />
        <Val etikett={t('Minnet')} varden={LAGEN} valt={lage === 'pa' ? 'pa' : 'av'} onValj={(v) => sattMinneslage(v)} />
        <p class="minne__text minne__text--tat">
          {lage === 'pa'
            ? t('Gör du något i en fil som du vill ha gjort nästa gång också, tryck Kom ihåg? i notisen. Det som matchar står sedan under Städa.')
            : t('Avstängt: inget föreslås och inget lärs in. Reglerna finns kvar.')}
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
              const aktiv = tab.id === activeTabId.value
              const delar: string[] = []
              if (tr.rader.size > 0) delar.push(raderText(tr.rader.size))
              if (tr.kolumner.length > 0) delar.push(kolumnerText(tr.kolumner.length))
              if (tr.ordning !== null) delar.push(t('ordning'))
              if (tr.verktyg.length > 0) delar.push(tf('{0} verktyg', formatCount(tr.verktyg.length)))
              if (tr.namnbyten.length > 0) delar.push(tr.namnbyten.length === 1 ? t('1 namnbyte') : tf('{0} namnbyten', formatCount(tr.namnbyten.length)))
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
                      korNyaAutomatiska(tabs.value)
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
        <div class="stadgrupp__rubrik minne__rubrikrad">
          {t('Regler')}
          <button class="lank stadgrupp__lank" onClick={() => setRedigerar(redigerar?.startsWith('ny-') ? null : 'ny-verktyg')}>
            {t('+ Ny regel')}
          </button>
        </div>
        {!tomt && (
          <div class="minne__filter">
            {SORTER.map((x) => (
              <button key={x.varde} class={`minne__flik${sort === x.varde ? ' minne__flik--vald' : ''}`} onClick={() => setSort(x.varde)}>
                {t(x.etikett)}
              </button>
            ))}
          </div>
        )}

        {redigerar !== null && redigerar.startsWith('ny-') && (
          <Nyregel sort={redigerar.slice(3) as Nysort} frame={frame} onSort={(x) => setRedigerar(`ny-${x}`)} onKlar={() => setRedigerar(null)} />
        )}
        {redigeradVerktyg && (
          <Verktygsredigerare
            regel={redigeradVerktyg}
            frame={frame}
            onSpara={(delta) => {
              uppdateraVerktygsregel(redigeradVerktyg.id, delta)
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
            onTaBort={() => {
              taBortVerktygsregel(redigeradVerktyg.id)
              setRedigerar(null)
            }}
          />
        )}
        {redigeradKolumn && (
          <Kolumnredigerare
            post={redigeradKolumn}
            frame={frame}
            onSpara={(delta) => {
              uppdateraKolumnminne(redigeradKolumn.id, delta)
              setRedigerar(null)
            }}
            onAvbryt={() => setRedigerar(null)}
            onTaBort={() => {
              taBortKolumnminne(redigeradKolumn.id)
              setRedigerar(null)
            }}
          />
        )}

        {tomt && !redigerar && (
          <p class="minne__text minne__text--tat">
            {t('Inga regler än. Ta bort en rad eller kolumn, flytta en kolumn, byt namn på en kolumn eller kör ett verktyg, och tryck Kom ihåg? i notisen. Eller lägg till en regel här.')}
          </p>
        )}

        <ul class="minne__lista">
          {visa('verktyg') &&
            m.verktyg
              .filter((v) => v.id !== redigerar)
              .map((v) => regel(v.id, t('Verktyg'), beskrivRegel(v), () => taBortVerktygsregel(v.id), v.lage === 'auto' ? t('automatiskt') : t('föreslås')))}
          {visa('rader') &&
            m.rader.map((r) =>
              redigerar === r.id ? (
                <li key={r.id}>
                  <Radredigerare
                    varden={r.varden}
                    alla={r.alla}
                    tab={tabFor(frame)}
                    onSpara={(varden, alla) => {
                      uppdateraRadminne(r.id, varden, alla)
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
                regel(
                  r.id,
                  t('Rad'),
                  <>
                    {t('Ta bort rader där')}{' '}
                    {r.varden.map((v, i) => (
                      <span key={i}>
                        {i > 0 && (r.alla ? ` ${t('och')} ` : eller)}
                        <b>{v.namn}</b> {t('är')} <code>{v.varde}</code>
                      </span>
                    ))}
                  </>,
                  () => taBortRadminne(r.id),
                  undefined,
                  true,
                  traff?.traffadePoster.has(r.id) ? (
                    <button class="lank minne__visa" onClick={() => visaRaderna(r)}>
                      {t('Visa raderna')}
                    </button>
                  ) : undefined,
                )
              ),
            )}
          {visa('kolumner') &&
            m.kolumner
              .filter((k) => k.id !== redigerar)
              .map((k) =>
                regel(
                  k.id,
                  t('Kolumn'),
                  <>
                    {t('Ta bort kolumnen')} <b>{k.namn}</b>
                  </>,
                  () => taBortKolumnminne(k.id),
                  [k.exakt ? t('exakt namn') : null, k.kravProv ? t('innehåll kontrolleras') : null, k.kravFil ? t('samma sorts fil') : null]
                    .filter(Boolean)
                    .join(' · ') || undefined,
                ),
              )}
          {visa('plats') &&
            [...m.platser]
              .sort((a, b) => a.plats - b.plats)
              .map((p) =>
                redigerar === p.id ? (
                  <li key={p.id}>
                    <Platsredigerare
                      namn={p.namn}
                      plats={p.plats}
                      tab={tabFor(frame)}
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
                  regel(
                    p.id,
                    t('Plats'),
                    <>
                      <b>{p.namn}</b> {tf('ska ligga på plats {0}', formatCount(p.plats))}
                    </>,
                    () => taBortPlatsminne(p.id),
                  )
                ),
              )}
          {visa('plats') &&
            m.grupper.map((g) =>
              redigerar === g.id ? (
                <li key={g.id}>
                  <Gruppredigerare
                    namn={g.namn}
                    tab={tabFor(frame)}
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
                regel(
                  g.id,
                  t('Ihop'),
                  <>
                    <b>{g.namn.join(' + ')}</b> {t('ska ligga intill varandra')}
                  </>,
                  () => taBortGruppminne(g.id),
                )
              ),
            )}
          {visa('snabb') &&
            m.sorteringar.map((x) =>
              regel(
                x.id,
                t('Sortering'),
                <>
                  <b>{x.namn}</b>: {x.nivaer.map((n) => `${n.kolumn} ${n.riktning === 'stigande' ? '↑' : '↓'}`).join(', ')}
                </>,
                () => taBortSortering(x.id),
                frame && sorteringFor(frame, x) === null ? t('kolumn saknas i filen') : undefined,
                false,
              ),
            )}
          {visa('snabb') &&
            m.filter.map((x) =>
              regel(
                x.id,
                t('Filter'),
                <>
                  <b>{x.namn}</b>: {x.inverterat ? `${t('inte')} ` : ''}
                  {x.regler
                    .map((r) => {
                      const op = t(operatorpost(r.operator).etikett)
                      const v = r.operator === 'iLista' ? (r.varden ?? []).join(' / ') : r.operator === 'mellan' ? `${r.varde} – ${r.varde2 ?? ''}` : r.varde
                      return `${r.kolumn} ${op}${v ? ` ${v}` : ''}`
                    })
                    .join(x.koppling === 'alla' ? ` ${t('och')} ` : ` ${t('eller')} `)}
                </>,
                () => taBortFilter(x.id),
                frame && filterFor(frame, x) === null ? t('kolumn saknas i filen') : undefined,
                false,
              ),
            )}
          {visa('namn') &&
            m.namnbyten.map((b) =>
              redigerar === b.id ? (
                <li key={b.id}>
                  <Namnbytesredigerare
                    regel={b}
                    tab={tabFor(frame)}
                    onSpara={(delta) => {
                      uppdateraNamnbyte(b.id, delta)
                      setRedigerar(null)
                      korNyaAutomatiska(tabs.value)
                    }}
                    onAvbryt={() => setRedigerar(null)}
                    onTaBort={() => {
                      taBortNamnbyte(b.id)
                      setRedigerar(null)
                    }}
                  />
                </li>
              ) : (
                regel(
                  b.id,
                  t('Byt namn'),
                  <>
                    <b>{b.fran.join(', ')}</b> → <b>{b.till}</b>
                  </>,
                  () => taBortNamnbyte(b.id),
                  b.lage === 'auto' ? t('automatiskt') : t('föreslås'),
                )
              ),
            )}
          {visa('namn') &&
            m.namn.map((g) =>
              redigerar === g.id ? (
                <li key={g.id}>
                  <Gruppredigerare
                    namn={g.varianter}
                    varianter
                    onSpara={(namn) => {
                      uppdateraNamngrupp(g.id, namn)
                      setRedigerar(null)
                      korNyaAutomatiska(tabs.value)
                    }}
                    onAvbryt={() => setRedigerar(null)}
                    onTaBort={() => {
                      taBortNamngrupp(g.id)
                      setRedigerar(null)
                    }}
                  />
                </li>
              ) : (
                regel(
                  g.id,
                  t('Namn'),
                  <>
                    <b>{g.varianter.join(' = ')}</b> {t('är samma kolumn')}
                  </>,
                  () => taBortNamngrupp(g.id),
                )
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

type Nysort = 'verktyg' | 'kolumn' | 'rad' | 'plats' | 'grupp' | 'byt' | 'namn'
const NYSORTER: { varde: Nysort; etikett: string }[] = [
  { varde: 'verktyg', etikett: 'Verktyg' },
  { varde: 'kolumn', etikett: 'Kolumn som ska bort' },
  { varde: 'rad', etikett: 'Rad som ska bort' },
  { varde: 'plats', etikett: 'Kolumnens plats' },
  { varde: 'grupp', etikett: 'Kolumner som hör ihop' },
  { varde: 'byt', etikett: 'Byt namn på kolumn' },
  { varde: 'namn', etikett: 'Samma kolumn, olika namn' },
]

/** En ny regel: sorten går att byta medan redigeraren är öppen. */
function Nyregel({ sort, frame, onSort, onKlar }: { sort: Nysort; frame: Frame | null; onSort: (s: Nysort) => void; onKlar: () => void }) {
  return (
    <div class="minne__ny">
      <div class="minne__filter">
        {NYSORTER.map((x) => (
          <button key={x.varde} class={`minne__flik${sort === x.varde ? ' minne__flik--vald' : ''}`} onClick={() => onSort(x.varde)}>
            {t(x.etikett)}
          </button>
        ))}
      </div>
      {sort === 'verktyg' && (
        <Verktygsredigerare
          frame={frame}
          onSpara={(delta) => {
            const ok = laggTillVerktygsregel(delta.steg!, delta.lage, delta.allaAvTyp)
            notify(!ok ? t('Det låg redan i Minnet.') : delta.lage === 'auto' ? t('Ligger nu i Minnet och körs automatiskt i nästa fil.') : t('Ligger nu i Minnet och föreslås under Städa.'))
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'kolumn' && (
        <Kolumnredigerare
          post={{ id: 'ny', namn: '' }}
          frame={frame}
          flera
          onSpara={(delta) => {
            const namn = delta.namn ?? ''
            const alla = (delta as { fleraNamn?: string[] }).fleraNamn ?? [namn]
            let n = 0
            for (const x of alla) {
              // Provet tas per kolumn ur den öppna filen när kontrollen är på och inget prov valts.
              const col = frame?.columns.find((c) => c.name === x)
              const prov = delta.prov ?? (delta.kravProv && col ? taProv(col) : undefined)
              if (!laggTillKolumnminne(x, prov, delta.fil)) continue
              n += 1
              const sist = minnet.value.kolumner[minnet.value.kolumner.length - 1]!
              uppdateraKolumnminne(sist.id, { exakt: delta.exakt, kravProv: delta.kravProv, kravFil: delta.kravFil })
            }
            notify(n === 0 ? t('Det låg redan i Minnet.') : n === 1 ? tf('Kolumnen ”{0}” ligger nu i Minnet.', alla[0]!.trim()) : tf('{0} ligger nu i Minnet.', kolumnerText(n)))
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'rad' && (
        <Radredigerare
          varden={[{ namn: frame?.columns[0]?.name ?? '', varde: '' }]}
          tab={tabFor(frame)}
          onSpara={(varden, alla) => {
            const n = laggTillRadminnen([varden], alla)
            notify(n === 0 ? t('Det låg redan i Minnet.') : t('Raden ligger nu i Minnet.'))
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'plats' && (
        <Platsredigerare
          namn=""
          plats={1}
          tab={tabFor(frame)}
          onSpara={(namn, plats) => {
            notify(laggTillPlatsminne(namn, plats) ? t('Platsen ligger nu i Minnet.') : t('Det låg redan i Minnet.'))
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'grupp' && (
        <Gruppredigerare
          namn={['', '']}
          tab={tabFor(frame)}
          onSpara={(namn) => {
            notify(laggTillGruppminne(namn) ? t('Gruppen ligger nu i Minnet.') : t('Det låg redan i Minnet.'))
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'byt' && (
        <Namnbytesredigerare
          tab={tabFor(frame)}
          onSpara={(delta) => {
            const ny = laggTillNamnbyte(delta.fran ?? [], delta.till ?? '', delta.lage)
            notify(!ny ? t('Det låg redan i Minnet.') : delta.lage === 'auto' ? t('Ligger nu i Minnet och byts automatiskt i nästa fil.') : t('Ligger nu i Minnet och föreslås under Städa.'))
            if (ny) korNyaAutomatiska(tabs.value)
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
      {sort === 'namn' && (
        <Gruppredigerare
          namn={['', '']}
          varianter
          onSpara={(namn) => {
            const [a, ...rest] = namn.map((x) => x.trim()).filter((x) => x !== '')
            let nytt = false
            for (const b of rest) if (laggTillNamnvariant(a!, b)) nytt = true
            notify(nytt ? t('Namnen räknas nu som samma kolumn.') : t('Det låg redan i Minnet.'))
            if (nytt) korNyaAutomatiska(tabs.value)
            onKlar()
          }}
          onAvbryt={onKlar}
        />
      )}
    </div>
  )
}

/* ---------- Flera minnen ---------- */

/**
 * Väljaren mellan de sparade minnena: ett per sorts fil man jobbar med.
 * Byte sker direkt; nytt, byt namn och ta bort ligger bakom små knappar så
 * att raden håller sig till en rad.
 */
function Minnesvaljare() {
  const alla = minnen()
  const aktivt = aktivtMinneId.value
  const [lage, setLage] = useState<'nytt' | 'kopia' | 'namn' | null>(null)
  const [text, setText] = useState('')
  const namnet = alla.find((m) => m.id === aktivt)?.namn ?? ''
  const klar = () => {
    if (lage === 'nytt') {
      nyttMinne(text)
      notify(tf('Nytt minne: {0}. Tomt tills du lägger in regler.', text.trim() || STANDARDNAMN_UI))
    } else if (lage === 'kopia') {
      kopieraMinne(aktivt, text)
      notify(tf('Kopia av {0}: {1}. Samma regler, ändra fritt.', namnet, text.trim() || `${namnet} (kopia)`))
    } else if (lage === 'namn') dopOmMinne(aktivt, text)
    setLage(null)
  }
  if (lage !== null)
    return (
      <div class="minne__valjare">
        <input
          class="minne__valjarfalt"
          autoFocus
          placeholder={lage === 'nytt' ? t('Namn på det nya minnet, till exempel AD-export') : lage === 'kopia' ? tf('Namn på kopian, annars {0}', `${namnet} (kopia)`) : t('Nytt namn')}
          aria-label={lage === 'namn' ? t('Nytt namn') : t('Namn på det nya minnet')}
          value={text}
          onInput={(e) => setText((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') klar()
            if (e.key === 'Escape') setLage(null)
          }}
        />
        <button class="knapp knapp--liten" onClick={() => setLage(null)}>
          {t('Avbryt')}
        </button>
        <button class="knapp knapp--liten knapp--primar" disabled={lage === 'namn' && text.trim() === ''} onClick={klar}>
          {lage === 'nytt' ? t('Skapa') : lage === 'kopia' ? t('Kopiera') : t('Spara')}
        </button>
      </div>
    )
  return (
    <div class="minne__valjare">
      <select class="minne__select minne__valjarfalt" aria-label={t('Aktivt minne')} value={aktivt} onChange={(e) => valjMinne((e.currentTarget as HTMLSelectElement).value)}>
        {alla.map((m) => (
          <option key={m.id} value={m.id}>
            {m.namn}
          </option>
        ))}
      </select>
      <button
        class="knapp knapp--liten"
        title={t('Nytt minne, till exempel för en annan sorts fil')}
        onClick={() => {
          setText('')
          setLage('nytt')
        }}
      >
        {t('Nytt…')}
      </button>
      <button
        class="knapp knapp--liten"
        title={t('Kopiera det här minnet till ett nytt, med samma regler')}
        aria-label={t('Kopiera')}
        onClick={() => {
          setText('')
          setLage('kopia')
        }}
      >
        ⧉
      </button>
      <button
        class="knapp knapp--liten"
        title={t('Byt namn')}
        aria-label={t('Byt namn')}
        onClick={() => {
          setText(namnet)
          setLage('namn')
        }}
      >
        ✎
      </button>
      {alla.length > 1 && (
        <button
          class="knapp knapp--liten"
          title={t('Ta bort det här minnet')}
          aria-label={t('Ta bort det här minnet')}
          onClick={() => {
            taBortMinne(aktivt)
            notify(tf('Minnet {0} är borttaget.', namnet))
          }}
        >
          ✕
        </button>
      )}
    </div>
  )
}

const STANDARDNAMN_UI = 'Standard'

/* ---------- Verktygsregler ---------- */

type Verktygssort = 'datum' | 'tal' | 'telefon' | 'stada'
const VERKTYGSSORTER: { varde: Verktygssort; etikett: string; typ: ColumnType }[] = [
  { varde: 'datum', etikett: 'Datum', typ: 'date' },
  { varde: 'tal', etikett: 'Tal', typ: 'number' },
  { varde: 'telefon', etikett: 'Telefon', typ: 'text' },
  { varde: 'stada', etikett: 'Städning', typ: 'text' },
]
/** Vad *alla kolumner av typen* heter i en mening. */
const TYPKOLUMNER: Partial<Record<ColumnType, string>> = {
  date: 'alla datumkolumner',
  number: 'alla talkolumner',
  text: 'alla textkolumner',
  email: 'alla e-postkolumner',
}

/** Regeln i klartext. För *alla av typen* står typen där kolumnnamnet skulle stått. */
function beskrivRegel(regel: Verktygsregel): string {
  if (!regel.allaAvTyp) return beskrivSteg(regel.steg)
  const namn = t(TYPKOLUMNER[regel.allaAvTyp] ?? 'alla kolumner')
  const steg = regel.steg as Profilsteg & { kolumn?: string | string[]; kolumner?: string[] }
  const kopia = { ...steg }
  if ('kolumner' in kopia) kopia.kolumner = [namn]
  if ('kolumn' in kopia) kopia.kolumn = namn
  return beskrivSteg(kopia as Profilsteg)
}

function sortFor(steg: Profilsteg): Verktygssort {
  return steg.typ === 'datum' || steg.typ === 'tal' || steg.typ === 'telefon' || steg.typ === 'stada' ? steg.typ : 'stada'
}

/** Ett nytt steg av sorten, med standardinställningar och kolumnen inskriven. */
function byggSteg(sort: Verktygssort, kolumn: string, val: { mal: Malformat; talformat: Talformat; telefonformat: Telefonformat; stadning: string }): Profilsteg {
  switch (sort) {
    case 'datum':
      return { typ: 'datum', kolumn, inst: { ...DATUMVAL, mal: val.mal, onError: 'behall' } }
    case 'tal':
      return { typ: 'tal', kolumn, inst: { punktArTusental: false, format: val.talformat, decimaler: null, onError: 'behall' } }
    case 'telefon':
      return { typ: 'telefon', kolumn, inst: { landsnummer: 46, format: val.telefonformat, onError: 'behall' } }
    case 'stada':
      return { typ: 'stada', kolumner: [kolumn], stadning: val.stadning }
  }
}

/** Kolumnnamnet ett steg pekar på, det första om flera. */
function stegetsNamn(steg: Profilsteg): string {
  const x = steg as { kolumn?: string | string[]; kolumner?: string[] }
  if (Array.isArray(x.kolumner)) return x.kolumner[0] ?? ''
  if (Array.isArray(x.kolumn)) return x.kolumn[0] ?? ''
  return x.kolumn ?? ''
}

/**
 * En verktygsregel, ny eller befintlig: verktyget och dess inställning, vilka
 * kolumner (en vid namn, eller alla av typen), när den körs, och för datum om
 * resultatet skrivs över eller får egen kolumn. Finns regeln redan och är av
 * en annan sort än de fyra här (e-post, ersätt, dela …) visas den som den är.
 */
function Verktygsredigerare(props: {
  regel?: Verktygsregel
  frame: Frame | null
  onSpara: (delta: Partial<Omit<Verktygsregel, 'id'>>) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const r = props.regel
  const kanBygga = !r || ['datum', 'tal', 'telefon', 'stada'].includes(r.steg.typ)
  const [sort, setSort] = useState<Verktygssort>(r ? sortFor(r.steg) : 'datum')
  const [mal, setMal] = useState<Malformat>(r?.steg.typ === 'datum' ? r.steg.inst.mal : 'datum')
  const [talformat, setTalformat] = useState<Talformat>(r?.steg.typ === 'tal' ? r.steg.inst.format : 'komma')
  const [telefonformat, setTelefonformat] = useState<Telefonformat>(r?.steg.typ === 'telefon' ? r.steg.inst.format : 'e164')
  const [stadning, setStadning] = useState(r?.steg.typ === 'stada' ? r.steg.stadning : 'trim')
  const [allaAvTyp, setAllaAvTyp] = useState<boolean>(r ? r.allaAvTyp !== undefined : true)
  const [kolumn, setKolumn] = useState(r ? stegetsNamn(r.steg) : (props.frame?.columns.find((c) => c.type === 'date')?.name ?? ''))
  const [lage, setLage] = useState<Verktygsregel['lage']>(r?.lage ?? 'foresla')
  const [nyKolumn, setNyKolumn] = useState<string | undefined>(r?.steg.typ === 'datum' ? r.steg.nyKolumn : undefined)

  const typ = VERKTYGSSORTER.find((x) => x.varde === sort)!.typ
  const steg: Profilsteg = kanBygga ? byggSteg(sort, kolumn.trim(), { mal, talformat, telefonformat, stadning }) : r!.steg
  if (steg.typ === 'datum' && nyKolumn !== undefined) steg.nyKolumn = nyKolumn
  const kan = allaAvTyp || kolumn.trim() !== ''
  const iFilen = props.frame && allaAvTyp ? props.frame.columns.filter((c) => c.type === typ).length : null
  const visning: Verktygsregel = { id: r?.id ?? 'ny', steg, lage, ...(allaAvTyp ? { allaAvTyp: typ } : {}) }

  const spara = () => props.onSpara({ steg, lage, allaAvTyp: allaAvTyp ? typ : undefined })
  const tab = tabFor(props.frame)
  const korNu = tab ? () => korRegelNu(tab, { verktyg: [{ id: 'nu', steg, lage, ...(allaAvTyp ? { allaAvTyp: typ } : {}) }] }) : undefined

  return (
    <div class="minne__redigerare">
      <p class="minne__mening minne__mening--rubrik">{beskrivRegel(visning)}</p>
      {kanBygga && (
        <>
          <div class="falt falt--tat">
            <span class="falt__etikett">{t('Verktyg')}</span>
            <Val etikett={t('Verktyg')} varden={VERKTYGSSORTER.map((x) => ({ varde: x.varde, etikett: t(x.etikett) }))} valt={sort} onValj={setSort} />
          </div>
          {sort === 'datum' && (
            <div class="falt falt--tat">
              <span class="falt__etikett">{t('Skriv om till')}</span>
              <Val etikett={t('Skriv om till')} varden={MALFORMAT.map((m) => ({ varde: m.varde, etikett: m.etikett, titel: m.exempel }))} valt={mal} onValj={setMal} />
            </div>
          )}
          {sort === 'tal' && (
            <div class="falt falt--tat">
              <span class="falt__etikett">{t('Decimaltecken')}</span>
              <Val etikett={t('Decimaltecken')} varden={TALFORMAT.map((m) => ({ varde: m.varde, etikett: t(m.etikett), titel: m.exempel }))} valt={talformat} onValj={setTalformat} />
            </div>
          )}
          {sort === 'telefon' && (
            <div class="falt falt--tat">
              <span class="falt__etikett">{t('Format')}</span>
              <Val etikett={t('Format')} varden={TELEFONFORMAT.map((m) => ({ varde: m.varde, etikett: m.etikett }))} valt={telefonformat} onValj={setTelefonformat} />
            </div>
          )}
          {sort === 'stada' && (
            <div class="falt falt--tat">
              <span class="falt__etikett">{t('Städning')}</span>
              <select class="minne__select" value={stadning} onChange={(e) => setStadning((e.currentTarget as HTMLSelectElement).value)}>
                {STADNINGAR.map((x) => (
                  <option key={x.id} value={x.id}>
                    {t(x.etikett)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div class="falt falt--tat">
            <span class="falt__etikett">{t('Kolumner')}</span>
            <Val
              etikett={t('Kolumner')}
              varden={[
                { varde: 'alla', etikett: t(TYPKOLUMNER[typ] ?? 'alla kolumner').replace(/^./, (c) => c.toUpperCase()) },
                { varde: 'en', etikett: t('En viss kolumn') },
              ]}
              valt={allaAvTyp ? 'alla' : 'en'}
              onValj={(v) => setAllaAvTyp(v === 'alla')}
            />
            {allaAvTyp ? (
              <p class="falt__hjalp">
                {iFilen === null
                  ? t('Varje kolumn som verktyget känner igen som den typen, i varje fil.')
                  : iFilen === 0
                    ? t('Den öppna filen har ingen sådan kolumn just nu.')
                    : tf('I den öppna filen: {0}.', props.frame!.columns.filter((c) => c.type === typ).map((c) => c.name).join(', '))}
              </p>
            ) : (
              <Kolumnval frame={props.frame} varde={kolumn} onVarde={setKolumn} />
            )}
          </div>
        </>
      )}
      {steg.typ === 'datum' && (
        <div class="falt falt--tat">
          <span class="falt__etikett">{t('Resultatet')}</span>
          <Val
            etikett={t('Resultatet')}
            varden={[
              { varde: 'over', etikett: t('Skriv över') },
              { varde: 'ny', etikett: t('Egen kolumn') },
            ]}
            valt={nyKolumn === undefined ? 'over' : 'ny'}
            onValj={(v) => setNyKolumn(v === 'over' ? undefined : (nyKolumn ?? `${allaAvTyp ? t('Datum') : kolumn} (${MALFORMAT.find((m) => m.varde === mal)?.etikett ?? ''})`))}
          />
          {nyKolumn !== undefined && (
            <div class="minne__parrad minne__parrad--en">
              <input aria-label={t('Namn på den nya kolumnen')} value={nyKolumn} onInput={(e) => setNyKolumn((e.currentTarget as HTMLInputElement).value)} />
            </div>
          )}
          {nyKolumn !== undefined && allaAvTyp && <p class="falt__hjalp">{t('Med flera datumkolumner får var och en sin egen: kolumnens namn följt av det här.')}</p>}
        </div>
      )}
      <div class="falt falt--tat">
        <span class="falt__etikett">{t('När')}</span>
        <Val etikett={t('När')} varden={LAGEN_VERKTYG.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={lage} onValj={setLage} />
        <p class="falt__hjalp">
          {lage === 'auto'
            ? t('Körs så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.')
            : t('Står som ett förkryssat kort i Städa. Inget ändras förrän du trycker Städa.')}
        </p>
      </div>
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} onKorNu={korNu} />
    </div>
  )
}

/** Ett kolumnnamn: välj ur den öppna filen eller skriv ett. */
function Kolumnval({ frame, varde, onVarde }: { frame: Frame | null; varde: string; onVarde: (v: string) => void }) {
  const finns = frame?.columns.some((c) => c.name === varde) ?? false
  usePlockare((x) => onVarde(x))
  return (
    <div class="minne__kolumnval">
      {frame && frame.columns.length > 0 && (
        <select class="minne__select" value={finns ? varde : ''} onChange={(e) => onVarde((e.currentTarget as HTMLSelectElement).value)}>
          <option value="">{t('Välj kolumn…')}</option>
          {frame.columns.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      <input list="minne-kolumnnamn" placeholder={t('eller skriv ett namn')} aria-label={t('Kolumnens namn')} value={varde} onInput={(e) => onVarde((e.currentTarget as HTMLInputElement).value)} />
      <Plockhjalp />
    </div>
  )
}

/* ---------- Redigerarna ---------- */

/**
 * Kopplar redigeraren till plockaren: så länge den är monterad går klick på
 * en kolumnrubrik eller cell i tabellen till `kor`. Senaste `kor` gäller, så
 * den kan stänga över vilket fält som har fokus.
 */
function usePlockare(kor: (namn: string, varde: string | null) => void): void {
  const ref = useRef(kor)
  ref.current = kor
  useEffect(() => {
    plockare.value = (n, v) => ref.current(n, v)
    return () => {
      plockare.value = null
    }
  }, [])
}

function Plockhjalp({ celler }: { celler?: boolean }) {
  return (
    <p class="minne__text minne__text--tat minne__plockhjalp">
      {celler ? t('Klicka på en kolumnrubrik i tabellen så fylls namnet i, eller på en cell så fylls kolumn och värde i.') : t('Klicka på en kolumnrubrik i tabellen så fylls namnet i.')}
    </p>
  )
}

/** Knapparna längst ned i en redigerare. */
function Redigerarfot(props: {
  kan: boolean
  onSpara: () => void
  onAvbryt: () => void
  onTaBort?: () => void
  /** *Kör nu i filen*: regeln som den står, utan att spara den. */
  onKorNu?: () => void
  vanster?: ComponentChildren
}) {
  return (
    <div class="minne__redigerarfot">
      {props.vanster}
      {props.onKorNu && (
        <button class="lank" disabled={!props.kan} title={t('Kör regeln som den står i den öppna filen, utan att spara den. Går att ångra.')} onClick={props.onKorNu}>
          {t('Kör nu i filen')}
        </button>
      )}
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
function Radredigerare(props: { varden: Par[]; alla?: boolean; tab?: Tab; onSpara: (varden: Par[], alla: boolean) => void; onAvbryt: () => void; onTaBort?: () => void }) {
  const [par, setPar] = useState<Par[]>(props.varden.length > 0 ? props.varden : [{ namn: '', varde: '' }])
  const [alla, setAlla] = useState(props.alla === true)
  const satt = (i: number, delta: Partial<Par>) => setPar((p) => p.map((x, j) => (j === i ? { ...x, ...delta } : x)))
  const kan = par.some((p) => p.namn.trim() !== '' && p.varde.trim() !== '')
  const spara = () => props.onSpara(par, alla && par.length > 1)
  const korNu = props.tab ? () => korRegelNu(props.tab!, { rader: [{ id: 'nu', varden: par, alla: alla && par.length > 1 }] }) : undefined
  // Paret som senast hade fokus: dit går ett klick i tabellen.
  const [fokus, setFokus] = useState(0)
  usePlockare((namn, varde) => {
    const i = Math.min(fokus, par.length - 1)
    satt(i, varde === null ? { namn } : { namn, varde })
  })
  return (
    <div class="minne__redigerare">
      {par.map((p, i) => (
        <div class={`minne__parrad${fokus === i ? ' minne__parrad--fokus' : ''}`} key={i}>
          <input list="minne-kolumnnamn" placeholder={t('Kolumn')} aria-label={t('Kolumn')} value={p.namn} onFocus={() => setFokus(i)} onInput={(e) => satt(i, { namn: (e.currentTarget as HTMLInputElement).value })} />
          <input placeholder={t('Värde')} aria-label={t('Värde')} value={p.varde} onFocus={() => setFokus(i)} onInput={(e) => satt(i, { varde: (e.currentTarget as HTMLInputElement).value })} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
          <button class="minne__bort" title={t('Ta bort värdet')} aria-label={t('Ta bort värdet')} disabled={par.length === 1} onClick={() => setPar((x) => x.filter((_, j) => j !== i))}>
            ✕
          </button>
        </div>
      ))}
      {par.length > 1 && (
        <div class="falt falt--tat">
          <span class="falt__etikett">{t('Känns igen när')}</span>
          <Val etikett={t('Känns igen när')} varden={VARDEVAL.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={alla ? 'alla' : 'nagot'} onValj={(v) => setAlla(v === 'alla')} />
        </div>
      )}
      <Redigerarfot
        kan={kan}
        onSpara={spara}
        onAvbryt={props.onAvbryt}
        onTaBort={props.onTaBort}
        onKorNu={korNu}
        vanster={
          <button class="lank" onClick={() => setPar((x) => [...x, { namn: '', varde: '' }])}>
            {t('+ Ett värde till')}
          </button>
        }
      />
      <p class="minne__text minne__text--tat">
        {alla && par.length > 1 ? t('Raden känns igen när alla värdena står under sin kolumn på samma rad.') : t('Raden känns igen när något av värdena står under sin kolumn.')}
      </p>
      <Plockhjalp celler />
    </div>
  )
}

/** En kolumn som ska bort: namnet, hur noga namnet ska stämma, och den utökade kontrollen. */
function Kolumnredigerare(props: {
  post: Kolumnminne
  frame: Frame | null
  /** Ny regel: kryssa för flera kolumner ur filen på en gång. */
  flera?: boolean
  onSpara: (delta: Partial<Omit<Kolumnminne, 'id'>> & { fleraNamn?: string[] }) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const [namn, setNamn] = useState(props.post.namn)
  const [valda, setValda] = useState<Set<string>>(() => new Set())
  const [exakt, setExakt] = useState(props.post.exakt === true)
  const [kravProv, setKravProv] = useState(props.post.kravProv === true)
  const [prov, setProv] = useState(props.post.prov)
  const [kravFil, setKravFil] = useState(props.post.kravFil === true)
  const [fil, setFil] = useState(props.post.fil)
  const [visaProv, setVisaProv] = useState(false)
  const alla = props.flera ? [...valda, ...(namn.trim() !== '' ? [namn.trim()] : [])] : [namn]
  const kan = alla.some((x) => x.trim() !== '') && (!kravProv || prov !== undefined || props.flera === true) && (!kravFil || fil !== undefined)
  const spara = () => props.onSpara({ namn: alla[0] ?? '', exakt, kravProv, prov, kravFil, fil, ...(props.flera ? { fleraNamn: alla } : {}) })
  const tab = tabFor(props.frame)
  const korNu = tab
    ? () =>
        korRegelNu(tab, {
          kolumner: alla.filter((x) => x.trim() !== '').map((x, i) => ({ id: `nu-${i}`, namn: x.trim(), exakt, kravProv, prov, kravFil, fil })),
        })
    : undefined
  // Kolumnen i den öppna filen med det här namnet: den man kan ta ett prov på.
  const iFilen = props.frame?.columns.find((c) => (exakt ? c.name === namn.trim() : c.name.trim().toLowerCase() === namn.trim().toLowerCase()))
  const slag = (typ: string) => t(SLAG[typ] ?? 'text')
  const vaxla = (n: string) =>
    setValda((v) => {
      const ny = new Set(v)
      if (ny.has(n)) ny.delete(n)
      else ny.add(n)
      return ny
    })
  const andel = props.frame && fil ? filandel(props.frame, fil) : null
  const iListan = (n: string) => props.frame?.columns.some((c) => c.name === n) ?? false
  usePlockare((x) => {
    if (props.flera && iListan(x)) vaxla(x)
    else setNamn(x)
  })
  return (
    <div class="minne__redigerare">
      {props.flera && props.frame && props.frame.columns.length > 0 ? (
        <>
          <span class="falt__etikett">{tf('Kolumner i {0}', props.frame.name)}</span>
          <ul class="minne__kryssrad">
            {props.frame.columns.map((c) => (
              <li key={c.id}>
                <label class={`minne__kryssval${valda.has(c.name) ? ' minne__kryssval--pa' : ''}`}>
                  <input type="checkbox" checked={valda.has(c.name)} onChange={() => vaxla(c.name)} />
                  <span>{c.name}</span>
                </label>
              </li>
            ))}
          </ul>
          <div class="minne__parrad minne__parrad--en">
            <input list="minne-kolumnnamn" placeholder={t('Eller ett annat namn')} aria-label={t('Kolumnens namn')} value={namn} onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
          </div>
          <Plockhjalp />
        </>
      ) : (
        <Kolumnval frame={props.frame} varde={namn} onVarde={setNamn} />
      )}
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
      <span class="falt__etikett">{t('Utökad kontroll')}</span>
      <label class="minne__kryss">
        <input
          type="checkbox"
          checked={kravFil}
          onChange={(e) => {
            const pa = (e.currentTarget as HTMLInputElement).checked
            setKravFil(pa)
            if (pa && fil === undefined && props.frame) setFil(filprofil(props.frame))
          }}
        />
        <span>
          <b>{t('Samma sorts fil')}</b>
          <span class="minne__kryss-text">
            {fil
              ? tf('Minst {0} % av de {1} kolumnnamnen från filen den togs bort i ska finnas med. En kolumn som heter Namn finns överallt; åtta av tio namn pekar ut en bestämd export.', String(Math.round(FILANDEL * 100)), formatCount(fil.length))
              : t('Kolumnnamnen i den öppna filen sparas som fingeravtryck. Nästa fil ska ha minst åtta av tio av dem.')}
            {andel !== null && kravFil && (
              <>
                {' '}
                {andel >= FILANDEL
                  ? tf('Den öppna filen stämmer: {0} % av namnen finns.', String(Math.round(andel * 100)))
                  : tf('Den öppna filen stämmer inte: bara {0} % av namnen finns.', String(Math.round(andel * 100)))}
              </>
            )}
          </span>
        </span>
      </label>
      {kravFil && fil && (
        <Chipslista
          varden={fil}
          etikett={t('Fingeravtrycket')}
          saknas={(n) => (props.frame ? kolumnMedNamn(props.frame, n) === undefined : false)}
          saknasText={t('Finns inte i den öppna filen')}
          ledtext={t('Lägg till ett kolumnnamn…')}
          lista="minne-kolumnnamn"
          onAndra={setFil}
          extra={
            props.frame ? (
              <button class="lank" onClick={() => setFil(filprofil(props.frame!))}>
                {tf('Ta om från {0}', props.frame.name)}
              </button>
            ) : null
          }
        />
      )}
      <label class="minne__kryss">
        <input type="checkbox" checked={kravProv} onChange={(e) => setKravProv((e.currentTarget as HTMLInputElement).checked)} />
        <span>
          <b>{t('Innehållet ska likna provet')}</b>
          <span class="minne__kryss-text">
            {prov
              ? tf('Provet: {0}, {1} olika värden. Minst en tiondel av filens värden ska finnas bland dem.', slag(prov.typ), formatCount(prov.varden.length))
              : props.flera
                ? t('Provet tas från varje ikryssad kolumn: typen och upp till femtio värden.')
                : t('Inget prov sparat. Ta ett från den öppna filen, så sparas typen och upp till femtio värden.')}
          </span>
        </span>
      </label>
      {kravProv && (
        <div class="minne__provyta">
          {prov && (
            <>
              <button class="lank" aria-expanded={visaProv} onClick={() => setVisaProv((v) => !v)}>
                {visaProv ? t('Dölj provet') : tf('Visa och ändra provet ({0} värden)', formatCount(prov.varden.length))}
              </button>
              {visaProv && (
                <div class="minne__prov">
                  <div class="falt falt--tat">
                    <span class="falt__etikett">{t('Typ')}</span>
                    <Val
                      etikett={t('Typ')}
                      varden={PROVTYPER.map((x) => ({ varde: x, etikett: slag(x) }))}
                      valt={prov.typ}
                      onValj={(typ) => setProv({ ...prov, typ })}
                    />
                  </div>
                  <Chipslista
                    varden={prov.varden}
                    etikett={t('Värdena i provet')}
                    ledtext={t('Lägg till ett värde…')}
                    normalisera
                    onAndra={(varden) => setProv({ ...prov, varden })}
                  />
                  <p class="minne__text minne__text--tat">
                    {t('En kolumn räknas som lik när typen passar och minst en tiondel av dess olika värden finns här. Värdena jämförs utan skiftläge och extra blanksteg.')}
                  </p>
                </div>
              )}
            </>
          )}
          {iFilen && !props.flera && (
            <button
              class="lank"
              onClick={() => {
                setProv(taProv(iFilen))
                setVisaProv(true)
              }}
            >
              {prov ? tf('Ta om provet från {0} i {1}', iFilen.name, props.frame!.name) : tf('Ta prov från {0} i {1}', iFilen.name, props.frame!.name)}
            </button>
          )}
          {prov && iFilen && innehallsprofil(iFilen).ifyllda > 0 && <p class="minne__text minne__text--tat">{provStammerText(iFilen, prov)}</p>}
        </div>
      )}
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} onKorNu={korNu} />
    </div>
  )
}

const PROVTYPER: ColumnType[] = ['text', 'number', 'date', 'email']

/**
 * En lista värden som chips med kryss, och ett fält för att lägga till.
 * Används för fingeravtrycket (kolumnnamn) och provet (värden).
 */
function Chipslista(props: {
  varden: string[]
  etikett: string
  ledtext: string
  /** En datalist att hämta förslag ur. */
  lista?: string
  /** Normalisera nya värden som provet gör: små bokstäver, ett blanksteg. */
  normalisera?: boolean
  saknas?: (v: string) => boolean
  saknasText?: string
  extra?: ComponentChildren
  onAndra: (varden: string[]) => void
}) {
  const [nytt, setNytt] = useState('')
  const lagg = () => {
    const v = props.normalisera ? nytt.trim().toLowerCase().replace(/\s+/g, ' ') : nytt.trim()
    if (v === '' || props.varden.includes(v)) {
      setNytt('')
      return
    }
    props.onAndra([...props.varden, v])
    setNytt('')
  }
  return (
    <div class="minne__chips">
      <ul class="minne__avtryck" aria-label={props.etikett}>
        {props.varden.map((n) => {
          const saknas = props.saknas?.(n) ?? false
          return (
            <li key={n} class={`minne__avtryckchip${saknas ? ' minne__avtryckchip--saknas' : ''}`} title={saknas ? props.saknasText : undefined}>
              <span>{n}</span>
              <button class="minne__chipkryss" title={t('Ta bort')} aria-label={tf('Ta bort {0}', n)} onClick={() => props.onAndra(props.varden.filter((x) => x !== n))}>
                ✕
              </button>
            </li>
          )
        })}
        {props.varden.length === 0 && <li class="minne__text minne__text--tat">{t('Tomt.')}</li>}
      </ul>
      <div class="minne__chipsfot">
        <input
          list={props.lista}
          placeholder={props.ledtext}
          aria-label={props.ledtext}
          value={nytt}
          onInput={(e) => setNytt((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              lagg()
            }
          }}
        />
        <button class="knapp knapp--liten" disabled={nytt.trim() === ''} onClick={lagg}>
          {t('Lägg till')}
        </button>
        {props.extra}
      </div>
    </div>
  )
}

const SLAG: Record<string, string> = { text: 'text', number: 'tal', date: 'datum', email: 'e-post', bool: 'ja/nej', empty: 'tomt' }

function provStammerText(col: Column, prov: Kolumnprov): string {
  return provStammer(col, prov) ? tf('Innehållet i {0} liknar provet.', col.name) : tf('Innehållet i {0} liknar inte provet: kolumnen skulle inte föreslås.', col.name)
}

/** En kolumn på en plats. */
function Platsredigerare(props: { namn: string; plats: number; tab?: Tab; onSpara: (namn: string, plats: number) => void; onAvbryt: () => void; onTaBort?: () => void }) {
  const [namn, setNamn] = useState(props.namn)
  const [plats, setPlats] = useState(String(props.plats))
  const n = Number.parseInt(plats, 10)
  const kan = namn.trim() !== '' && Number.isFinite(n) && n >= 1
  const spara = () => props.onSpara(namn, n)
  const korNu = props.tab ? () => korRegelNu(props.tab!, { platser: [{ id: 'nu', namn: namn.trim(), plats: n }] }) : undefined
  usePlockare((x) => setNamn(x))
  return (
    <div class="minne__redigerare">
      <div class="minne__parrad minne__parrad--plats">
        <input list="minne-kolumnnamn" placeholder={t('Kolumnens namn')} aria-label={t('Kolumnens namn')} value={namn} onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
        <label class="minne__platsfalt">
          <span>{t('Plats')}</span>
          <input type="number" min={1} aria-label={t('Plats')} value={plats} onInput={(e) => setPlats((e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
        </label>
      </div>
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} onKorNu={korNu} />
      <Plockhjalp />
    </div>
  )
}

/**
 * Ett namnbyte: de gamla namnen (ett eller flera, klicka i filen eller
 * skriv), det nya, och när det ska ske. Skiljer sig från *Samma kolumn,
 * olika namn* genom att rubriken faktiskt skrivs om.
 */
function Namnbytesredigerare(props: {
  regel?: Namnbyte
  tab?: Tab
  onSpara: (delta: Partial<Omit<Namnbyte, 'id'>>) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const r = props.regel
  const [fran, setFran] = useState<string[]>(r && r.fran.length > 0 ? r.fran : [''])
  const [till, setTill] = useState(r?.till ?? '')
  const [lage, setLage] = useState<Namnbyte['lage']>(r?.lage ?? 'auto')
  /** Fältet som plockaren fyller: index i `fran`, eller `-1` för det nya namnet. */
  const [fokus, setFokus] = useState(0)
  const satt = (i: number, v: string) => setFran((x) => x.map((y, j) => (j === i ? v : y)))
  usePlockare((x) => (fokus === -1 ? setTill(x) : satt(Math.min(fokus, fran.length - 1), x)))
  const rena = fran.map((x) => x.trim()).filter((x) => x !== '')
  const kan = rena.length > 0 && till.trim() !== '' && !rena.some((x) => x.toLowerCase() === till.trim().toLowerCase())
  const spara = () => props.onSpara({ fran: rena, till: till.trim(), lage })
  const korNu = props.tab ? () => korRegelNu(props.tab!, { namnbyten: [{ id: 'nu', fran: rena, till: till.trim(), lage }] }) : undefined
  const frame = props.tab?.frame ?? null
  const iFilen = frame ? rena.filter((n) => frame.columns.some((c) => c.name.trim().toLowerCase() === n.toLowerCase())) : []
  const upptaget = frame ? frame.columns.some((c) => c.name.trim().toLowerCase() === till.trim().toLowerCase()) : false

  return (
    <div class="minne__redigerare">
      <p class="minne__text minne__text--tat">
        {t('Kolumnen byter namn i varje fil den dyker upp i: Users blir Användare. Vill du bara att Minnet ska känna igen kolumnen under båda namnen, utan att ändra något, välj Samma kolumn, olika namn i stället.')}
      </p>
      <div class="falt falt--tat">
        <span class="falt__etikett">{t('Heter')}</span>
        {fran.map((x, i) => (
          <div class={`minne__parrad minne__parrad--grupp${fokus === i ? ' minne__parrad--fokus' : ''}`} key={i}>
            <input
              list="minne-kolumnnamn"
              placeholder={i === 0 ? t('Namnet i filen, t.ex. Users') : t('Eller det här namnet')}
              aria-label={t('Namnet i filen')}
              value={x}
              onFocus={() => setFokus(i)}
              onInput={(e) => satt(i, (e.currentTarget as HTMLInputElement).value)}
              onKeyDown={tangenter(kan, spara, props.onAvbryt)}
            />
            <button class="minne__bort" title={t('Ta bort')} aria-label={t('Ta bort')} disabled={fran.length <= 1} onClick={() => setFran((y) => y.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        ))}
        <button class="lank" onClick={() => setFran((x) => [...x, ''])}>
          {t('+ Ett namn till')}
        </button>
      </div>
      <div class="falt falt--tat">
        <span class="falt__etikett">{t('Ska heta')}</span>
        <div class={`minne__parrad minne__parrad--en${fokus === -1 ? ' minne__parrad--fokus' : ''}`}>
          <input
            list="minne-kolumnnamn"
            placeholder={t('Det nya namnet, t.ex. Användare')}
            aria-label={t('Det nya namnet')}
            value={till}
            onFocus={() => setFokus(-1)}
            onInput={(e) => setTill((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={tangenter(kan, spara, props.onAvbryt)}
          />
        </div>
        {frame && rena.length > 0 && (
          <p class="falt__hjalp">
            {upptaget
              ? tf('Den öppna filen har redan en kolumn som heter {0}: inget byts där.', till.trim())
              : iFilen.length > 0
                ? tf('I den öppna filen: {0} byter namn.', iFilen.join(', '))
                : t('Den öppna filen har ingen kolumn med det namnet just nu.')}
          </p>
        )}
      </div>
      <div class="falt falt--tat">
        <span class="falt__etikett">{t('När')}</span>
        <Val etikett={t('När')} varden={LAGEN_VERKTYG.map((v) => ({ varde: v.varde, etikett: t(v.etikett) }))} valt={lage} onValj={setLage} />
        <p class="falt__hjalp">
          {lage === 'auto'
            ? t('Byts så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.')
            : t('Står som ett förkryssat kort i Städa. Inget ändras förrän du trycker Städa.')}
        </p>
      </div>
      <Redigerarfot kan={kan} onSpara={spara} onAvbryt={props.onAvbryt} onTaBort={props.onTaBort} onKorNu={korNu} />
      <Plockhjalp />
    </div>
  )
}

/** Kolumner som hör ihop, i ordning. */
function Gruppredigerare(props: {
  namn: string[]
  /** Namnvarianter i stället för en grupp som hör ihop: andra ledtexter. */
  varianter?: boolean
  tab?: Tab
  onSpara: (namn: string[]) => void
  onAvbryt: () => void
  onTaBort?: () => void
}) {
  const [namn, setNamn] = useState<string[]>(props.namn.length >= 2 ? props.namn : [...props.namn, '', ''].slice(0, 2))
  const satt = (i: number, v: string) => setNamn((x) => x.map((y, j) => (j === i ? v : y)))
  const kan = namn.filter((x) => x.trim() !== '').length >= 2
  const spara = () => props.onSpara(namn)
  const korNu = props.tab && !props.varianter ? () => korRegelNu(props.tab!, { grupper: [{ id: 'nu', namn: namn.map((x) => x.trim()).filter((x) => x !== '') }] }) : undefined
  const [fokus, setFokus] = useState(0)
  usePlockare((x) => satt(Math.min(fokus, namn.length - 1), x))
  const ledtext = (i: number) => (props.varianter ? (i === 0 ? t('Namnet i en fil, t.ex. username') : t('Samma kolumn i en annan fil, t.ex. SamAccountName')) : t('Kolumnens namn'))
  return (
    <div class="minne__redigerare">
      {props.varianter && (
        <p class="minne__text minne__text--tat">
          {t('Samma kolumn heter ofta olika i olika filer: username i en, Användarnamn i nästa, SamAccountName i AD. Skriv namnen här, så räknar Minnet dem som en och samma kolumn i alla regler: rader, kolumner, platser och verktyg. Rubriken i filen ändras inte; ska den det, välj Byt namn på kolumn.')}
        </p>
      )}
      {namn.map((x, i) => (
        <div class={`minne__parrad minne__parrad--grupp${fokus === i ? ' minne__parrad--fokus' : ''}`} key={i}>
          <span class="minne__platsnr">{formatCount(i + 1)}</span>
          <input list="minne-kolumnnamn" placeholder={ledtext(i)} aria-label={t('Kolumnens namn')} value={x} onFocus={() => setFokus(i)} onInput={(e) => satt(i, (e.currentTarget as HTMLInputElement).value)} onKeyDown={tangenter(kan, spara, props.onAvbryt)} />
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
        onKorNu={korNu}
        vanster={
          <button class="lank" onClick={() => setNamn((x) => [...x, ''])}>
            {props.varianter ? t('+ Ett namn till') : t('+ En kolumn till')}
          </button>
        }
      />
      <Plockhjalp />
    </div>
  )
}
