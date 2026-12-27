import { useEffect, useMemo, useState } from 'preact/hooks'
import { Notis, Val } from './parts.js'
import { Filval } from './Filval.jsx'
import type { Column, ColumnId, Frame } from '../core/types.js'
import { findColumn, kopieraFrame, visibleColumns } from '../core/frame/frame.js'
import { getCell } from '../core/frame/column.js'
import { cellfarg } from '../core/frame/farg.js'
import { rubriknyckel } from '../core/ops/rubriker.js'
import { normalisera, nyckelavvikelse, type Matchningstyp } from '../core/ops/match.js'
import {
  JAMFORTYPER,
  UTFALLSFARG,
  UTFALLSTEXT,
  Utfall,
  jamfor,
  utfallskolumn,
  type Jamforlage,
  type Jamforpar,
  type Jamfortyp,
  type Parresultat,
  type Sidoresultat,
  type Utfallskod,
} from '../core/ops/jamfor.js'
import { formatCount } from '../core/locale/sv.js'
import { stangJamfor } from '../state/jamfor.js'
import { fargaPerRad } from '../state/farg.js'
import { infogaKolumner } from '../state/edits.js'
import { activeTabId, closeTab, openFrame, undo, type Tab } from '../state/store.js'
import { Resultatval } from './Resultatval.jsx'
import { Forhandsgranskning } from './Forhandsgranskning.jsx'
import { automatcha } from './automatch.js'
import { notify } from '../state/store.js'
import { rader as raderText, t, tf, tj } from './sprak.js'

/**
 * Jämför två tabeller.
 *
 * Sammanslagningen bygger en ny fil; det här verktyget skriver i de filer
 * man redan har. Man väljer två flikar — eller samma flik två gånger, för
 * att ställa kolumn A mot kolumn C — ett eller flera kolumnpar, och hur
 * svaret ska se ut: färg i cellerna, en resultatkolumn per par, eller båda.
 * Räknarna och rutorna räknas om medan man ställer in, av samma funktion
 * som knappen kör.
 *
 * Två lägen. **Rad mot rad** går på det man ser, så att en sortering av
 * båda flikarna på samma nyckel gör att rätt rader möts. **Finns någonstans**
 * letar upp varje värde var som helst i den andra kolumnen.
 */

/** Så många rader varje filruta visar. */
const PROVRADER = 6

/** Så många rader skillnadsrutan visar. */
const SKILLNADSRADER = 12

type Kolumnval = 'vanster' | 'bada'

/** Den nya vyn (brickor och par) eller den klassiska (rullgardiner). Sparas per webbläsare. */
type Jamforvisning = 'ny' | 'klassisk'
const VISNINGSNYCKEL = 'csv-verkstan.jamfor.visning'

export function Jamfor(props: {
  flikar: { id: string; frame: Frame; tab: Tab }[]
  /** Fliken man stod i när vyn öppnades, som förval för vänstersidan. */
  aktivId: string | null
  onKlar: (text: string, angra: (() => void) | null) => void
}) {
  const flikar = props.flikar
  const [vansterId, setVansterId] = useState(() => props.aktivId ?? flikar[0]?.id ?? '')
  const [hogerId, setHogerId] = useState(
    () => flikar.find((f) => f.id !== (props.aktivId ?? flikar[0]?.id))?.id ?? flikar[0]?.id ?? '',
  )
  const vansterFlik = flikar.find((f) => f.id === vansterId) ?? null
  const hogerFlik = flikar.find((f) => f.id === hogerId) ?? null
  const vanster = vansterFlik?.frame ?? null
  const hoger = hogerFlik?.frame ?? null
  const sammaFlik = vansterId === hogerId

  const [lage, setLage] = useState<Jamforlage>('radMotRad')
  const [par, setPar] = useState<Jamforpar[]>([])
  // Sant tills användaren rört paren själv; då slutar förslaget skriva över.
  const [egnaPar, setEgnaPar] = useState(false)
  const [farga, setFarga] = useState(true)
  const [fargaVilka, setFargaVilka] = useState<Record<'skiljer' | 'saknas' | 'lika', boolean>>({
    skiljer: true,
    saknas: true,
    lika: false,
  })
  const [kolumn, setKolumn] = useState(true)
  /** Svaret i en ny fil (kopia av vänsterfilen, förval) eller i filerna själva. */
  const [nyFil, setNyFil] = useState(true)
  /** Förhandsgranskningen: vänsterfilen som den skulle bli, utan att något sparas. */
  const [granskar, setGranskar] = useState(false)
  const [kolumnVar, setKolumnVar] = useState<Kolumnval>('vanster')
  const [visa, setVisa] = useState<'alla' | 'skillnader'>('skillnader')
  /*
   * Två vyer tills vidare (Tim, 2026-12-27): den nya tänker om var knappar
   * och fält står — filernas kolumner som brickor man parar med klick,
   * räknare på varje par, svaret som tydliga val — och den klassiska står
   * kvar som val.
   */
  const [visning, setVisning] = useState<Jamforvisning>(() => (localStorage.getItem(VISNINGSNYCKEL) === 'klassisk' ? 'klassisk' : 'ny'))
  const valjVisning = (v: Jamforvisning) => {
    setVisning(v)
    localStorage.setItem(VISNINGSNYCKEL, v)
  }

  /* Håller de två valen på flikar som faktiskt finns. */
  const fliksignatur = flikar.map((f) => f.id).join(',')
  useEffect(() => {
    const nyV = flikar.some((f) => f.id === vansterId) ? vansterId : (flikar[0]?.id ?? '')
    const nyH = flikar.some((f) => f.id === hogerId) ? hogerId : nyV
    if (nyV === vansterId && nyH === hogerId) return
    setVansterId(nyV)
    setHogerId(nyH)
    setEgnaPar(false)
  }, [fliksignatur])

  /**
   * Förslaget: kolumner med samma rubrik, i vänsterfilens ordning. Finns
   * inga sådana blir det första kolumnen mot första — en rad att ställa in
   * på är bättre än ingen. Samma flik på båda sidor får två olika kolumner,
   * för samma kolumn mot sig själv är alltid lika.
   */
  const forslag = useMemo((): Jamforpar[] => {
    if (!vanster || !hoger) return []
    const vk = visibleColumns(vanster)
    const hk = visibleColumns(hoger)
    if (vk.length === 0 || hk.length === 0) return []
    if (vanster === hoger) {
      return [{ vansterColId: vk[0]!.id, hogerColId: (hk[1] ?? hk[0])!.id, typ: 'oberoende' }]
    }
    const lika: Jamforpar[] = []
    for (const c of vk) {
      const partner = hk.find((h) => rubriknyckel(h.name) === rubriknyckel(c.name))
      if (partner) lika.push({ vansterColId: c.id, hogerColId: partner.id, typ: 'oberoende' })
    }
    if (lika.length > 0) return lika.slice(0, 1)
    return [{ vansterColId: vk[0]!.id, hogerColId: hk[0]!.id, typ: 'oberoende' }]
  }, [vanster, hoger])
  const aktivaPar = egnaPar ? par : forslag

  const resultat = useMemo(
    () => (vanster && hoger ? jamfor(vanster, hoger, aktivaPar, lage) : []),
    [vanster, hoger, aktivaPar, lage, vansterFlik?.tab.dataRevision, hogerFlik?.tab.dataRevision],
  )

  const vansterKolumner = vanster ? visibleColumns(vanster) : []
  const hogerKolumner = hoger ? visibleColumns(hoger) : []

  /* ---------- Handtag ---------- */

  const andraPar = (i: number, delta: Partial<Jamforpar>) => {
    const nya = aktivaPar.map((p) => ({ ...p }))
    nya[i] = { ...nya[i]!, ...delta }
    setEgnaPar(true)
    setPar(nya)
  }

  const laggPar = () => {
    const v = vansterKolumner.find((c) => !aktivaPar.some((p) => p.vansterColId === c.id)) ?? vansterKolumner[0]
    const h =
      (v && hoger && vanster !== hoger
        ? hogerKolumner.find((c) => rubriknyckel(c.name) === rubriknyckel(v.name))
        : undefined) ??
      hogerKolumner.find((c) => !aktivaPar.some((p) => p.hogerColId === c.id)) ??
      hogerKolumner[0]
    if (!v || !h) return
    setEgnaPar(true)
    setPar([...aktivaPar.map((p) => ({ ...p })), { vansterColId: v.id, hogerColId: h.id, typ: 'oberoende' }])
  }

  const taBortPar = (i: number) => {
    setEgnaPar(true)
    setPar(aktivaPar.filter((_, j) => j !== i).map((p) => ({ ...p })))
  }

  /** Ett bestämt par, från brickorna i den nya vyn. */
  const laggParMed = (vansterColId: ColumnId, hogerColId: ColumnId) => {
    if (aktivaPar.some((p) => p.vansterColId === vansterColId && p.hogerColId === hogerColId)) return
    setEgnaPar(true)
    setPar([...aktivaPar.map((p) => ({ ...p })), { vansterColId, hogerColId, typ: 'oberoende' }])
  }

  /** Flera par på en gång, från Automatcha. */
  const laggParFlera = (nya: { vansterColId: ColumnId; hogerColId: ColumnId }[]) => {
    if (nya.length === 0) return
    setEgnaPar(true)
    setPar([...aktivaPar.map((p) => ({ ...p })), ...nya.map((p) => ({ ...p, typ: 'oberoende' as Jamfortyp }))])
  }

  const byt = () => {
    setVansterId(hogerId)
    setHogerId(vansterId)
    setEgnaPar(false)
  }

  /** Par som färgar samma kolumn — det sista vinner, och det ska sägas. */
  const dubbelfargade = useMemo(() => {
    if (!farga) return 0
    const sedda = new Set<string>()
    let n = 0
    for (const p of aktivaPar) {
      for (const nyckel of [`v${p.vansterColId}`, `h${p.hogerColId}`]) {
        if (sedda.has(nyckel)) n += 1
        sedda.add(nyckel)
      }
    }
    return n
  }, [aktivaPar, farga])

  const utfallFarg = (kod: Utfallskod): number | null => {
    if (kod === Utfall.ejJamford) return null
    const vill =
      kod === Utfall.skiljer
        ? fargaVilka.skiljer
        : kod === Utfall.saknas || kod === Utfall.tom
          ? fargaVilka.saknas
          : fargaVilka.lika
    if (!vill) return null
    return UTFALLSFARG[kod] ?? 0
  }

  /*
   * Ramen till förhandsgranskningen: en kopia av vänsterfilen med
   * resultatkolumnerna infogade, och färgen som klass per cell. Samma
   * utfall som körningen använder, bara utan att något skrivs.
   */
  const granskning = useMemo(() => {
    if (!granskar || !vanster || !hoger) return null
    const kopia = kopieraFrame(vanster, vanster.name)
    const perKolumn = new Map<ColumnId, Parresultat>()
    for (const r of [...resultat].reverse()) {
      const colV = findColumn(vanster, r.par.vansterColId)
      const colH = findColumn(hoger, r.par.hogerColId)
      if (!colV || !colH) continue
      perKolumn.set(colV.id, r)
      if (kolumn) {
        const index = kopia.columns.findIndex((c) => c.id === colV.id) + 1
        kopia.columns.splice(index, 0, utfallskolumn(tf('Jämförelse {0} ↔ {1}', colV.name, colH.name), r.vanster, lage === 'finnsNagonstans'))
      }
    }
    const cellklass = (col: Column, rad: number) => {
      if (!farga) return undefined
      const r = perKolumn.get(col.id)
      if (!r) return undefined
      const kod = r.vanster.utfall[rad] as Utfallskod
      return utfallFarg(kod) === null ? undefined : UTFALLSKLASS[kod]
    }
    return { frame: kopia, cellklass }
  }, [granskar, vanster, hoger, resultat, kolumn, farga, fargaVilka, lage])

  const kor = () => {
    if (!vanster || !hoger || !vansterFlik || !hogerFlik || resultat.length === 0) return
    /*
     * Ett steg per flik och sak: kolumnerna som ett, färgen som ett. Är
     * båda sidor samma flik slås jobben ihop, så att Ctrl+Z backar hela
     * körningen och inte halva.
     */
    /*
     * *Ny fil*: svaret skrivs i en kopia av vänsterfilen, och högerfilen rörs
     * inte alls. Kopian har samma kolumn-id:n, så paren pekar rätt i den.
     */
    const malV = nyFil ? openFrame(kopieraFrame(vanster, tf('{0} – jämförelse', vanster.name))) : vansterFlik.tab
    const skrivHoger = !nyFil && !sammaFlik
    const perFlik = new Map<Tab, { kolumner: { col: Column; efter: ColumnId }[]; farg: { col: Column; farg: (r: number) => number | null }[] }>()
    const hamta = (tab: Tab) => {
      let post = perFlik.get(tab)
      if (!post) {
        post = { kolumner: [], farg: [] }
        perFlik.set(tab, post)
      }
      return post
    }
    for (const r of resultat) {
      const colV = findColumn(vanster, r.par.vansterColId)!
      const colH = findColumn(hoger, r.par.hogerColId)!
      const sidor: { tab: Tab; frame: Frame; col: Column; sida: Sidoresultat; motsatt: Column }[] = [
        { tab: malV, frame: vanster, col: colV, sida: r.vanster, motsatt: colH },
      ]
      if (skrivHoger && kolumnVar === 'bada') {
        sidor.push({ tab: hogerFlik.tab, frame: hoger, col: colH, sida: r.hoger, motsatt: colV })
      }
      if (kolumn) {
        for (const s of sidor) {
          const namn = tf('Jämförelse {0} ↔ {1}', s.col.name, s.motsatt.name)
          hamta(s.tab).kolumner.push({ col: utfallskolumn(namn, s.sida, lage === 'finnsNagonstans'), efter: s.col.id })
        }
      }
      if (farga) {
        // I en ny fil är det kopians kolumn som ska färgas, inte originalets.
        const colMal = findColumn(malV.frame, colV.id) ?? colV
        hamta(malV).farg.push({ col: colMal, farg: (rad) => utfallFarg(r.vanster.utfall[rad] as Utfallskod) })
        if (skrivHoger) {
          hamta(hogerFlik.tab).farg.push({ col: colH, farg: (rad) => utfallFarg(r.hoger.utfall[rad] as Utfallskod) })
        }
      }
    }

    const steg: { tab: Tab; antal: number }[] = []
    for (const [tab, post] of perFlik) {
      let antal = 0
      // Kolumnerna infogas bakifrån, så att varje hamnar direkt efter sin källa.
      for (const k of [...post.kolumner].reverse()) {
        const index = tab.frame.columns.findIndex((c) => c.id === k.efter) + 1
        infogaKolumner(tab, [k.col], index, tf('Jämförde {0}', k.col.name), 'jamfor')
        antal += 1
      }
      if (post.farg.length > 0) {
        const n = fargaPerRad(tab, tf('Färgade jämförelsen i {0}', tab.frame.name), post.farg)
        if (n > 0) antal += 1
      }
      if (antal > 0) steg.push({ tab, antal })
    }

    const text = tf(
      '{0} lika, {1} skiljer sig, {2} saknas.',
      formatCount(resultat.reduce((s, r) => s + r.vanster.antal[Utfall.lika], 0)),
      formatCount(resultat.reduce((s, r) => s + r.vanster.antal[Utfall.skiljer], 0)),
      formatCount(resultat.reduce((s, r) => s + r.vanster.antal[Utfall.saknas] + r.vanster.antal[Utfall.tom], 0)),
    )
    activeTabId.value = malV.id
    stangJamfor()
    const angra =
      steg.length === 0
        ? null
        : () => {
            for (const s of steg) for (let i = 0; i < s.antal; i++) undo(s.tab)
            // Kopian var hela resultatet; att ångra är att stänga den.
            if (nyFil) closeTab(malV.id)
          }
    props.onKlar(steg.length === 0 ? `${text} ${t('Inget skrevs — inget att färga eller ingen kolumn vald.')}` : text, angra)
  }

  /* ---------- Tomt läge ---------- */

  if (flikar.length === 0 || !vanster || !hoger) {
    return (
      <div class="jamfor jamfor--tomt">
        <div class="jamfor__topp">
          <h2>{t('Jämför två tabeller')}</h2>
        </div>
        <div class="jamfor__tomtkropp">
          <p class="tomt__rubrik">{t('Öppna en fil först')}</p>
          <p class="tomt__underrubrik">
            {t('Jämförelsen behöver minst en öppen flik — två för att ställa filer mot varandra, eller en för att ställa två kolumner i samma fil mot varandra.')}
          </p>
        </div>
        <div class="jamfor__fot">
          <span class="jamfor__fot__text" />
          <button class="knapp" onClick={stangJamfor}>
            {t('Avbryt')}
          </button>
        </div>
      </div>
    )
  }

  const skriverNagot = (farga && aktivaPar.length > 0) || (kolumn && aktivaPar.length > 0)

  return (
    <div class="jamfor">
      <div class="jamfor__topp jamfor__topp--mening">
        <h2>{t('Jämför')}</h2>
        <div class="mening">
          <Filval
            flikar={flikar}
            valt={vansterId}
            etikett={t('Vänster')}
            farg={1}
            onValj={(v) => {
              setVansterId(v)
              setEgnaPar(false)
            }}
          />
          <span class="mening__ord">{t('mot')}</span>
          {/* Samma flik får stå på båda sidor: kolumn A mot kolumn C i en fil. */}
          <Filval
            flikar={flikar}
            valt={hogerId}
            etikett={t('Höger')}
            farg={2}
            onValj={(v) => {
              setHogerId(v)
              setEgnaPar(false)
            }}
          />
          <button class="knapp knapp--tyst knapp--rund" title={t('Byt håll: vänster blir höger.')} aria-label={t('Byt håll')} onClick={byt}>
            ⇄
          </button>
        </div>
        <div class="jamfor__visningsval">
          <Val<Jamforvisning>
            etikett={t('Vy')}
            valt={visning}
            onValj={valjVisning}
            varden={[
              { varde: 'ny', etikett: t('Ny vy') },
              { varde: 'klassisk', etikett: t('Klassisk') },
            ]}
          />
        </div>
        {visning === 'klassisk' && resultat.length > 0 && (
          <div class="vytal">
            {resultat.map((r) => (
              <Raknare key={`${r.par.vansterColId}-${r.par.hogerColId}`} r={r} vanster={vanster} hoger={hoger} lage={lage} />
            ))}
          </div>
        )}
      </div>

      {visning === 'ny' ? (
        <JamforNy
          vanster={vanster}
          hoger={hoger}
          vansterKolumner={vansterKolumner}
          hogerKolumner={hogerKolumner}
          aktivaPar={aktivaPar}
          resultat={resultat}
          lage={lage}
          onLage={setLage}
          onAndraPar={andraPar}
          onTaBortPar={taBortPar}
          onLaggPar={laggParMed}
          onLaggParFlera={laggParFlera}
          farga={farga}
          onFarga={setFarga}
          fargaVilka={fargaVilka}
          onFargaVilka={setFargaVilka}
          kolumn={kolumn}
          onKolumn={setKolumn}
          kolumnVar={kolumnVar}
          onKolumnVar={setKolumnVar}
          sammaFlik={sammaFlik}
          dubbelfargade={dubbelfargade}
        />
      ) : (
      <div class="jamfor__installningar">
        <div class="falt">
          <span class="falt__etikett">{t('Så jämförs raderna')}</span>
          <select
            class="nivarad__kolumn"
            aria-label={t('Så jämförs raderna')}
            value={lage}
            onChange={(e) => setLage((e.currentTarget as HTMLSelectElement).value as Jamforlage)}
          >
            <option value="radMotRad">{t('Rad mot rad')}</option>
            <option value="finnsNagonstans">{t('Finns någonstans')}</option>
          </select>
          <p class="verktyg__sammanfattning jamfor__lagetext">
            {t(
              lage === 'radMotRad'
                ? 'Rad 1 mot rad 1, rad 2 mot rad 2 — i den ordning du ser raderna. Sortera båda flikarna på samma sak först, så möts rätt rader.'
                : 'Varje värde i vänsterkolumnen letas upp var som helst i högerkolumnen, och tvärtom. Att det finns räcker; antalet visas.',
            )}
          </p>
        </div>

        <div class="falt">
          <span class="falt__etikett">{t('Kolumner att jämföra')}</span>
          {aktivaPar.map((p, i) => (
            <div class="jamfor__par" key={i}>
              <div class="regel">
                <span class="parbricka kolkarta__fil-1" title={vanster.name}>
                  <select
                    class="nivarad__kolumn parbricka__val"
                    aria-label={tf('Vänsterkolumn i par {0}', i + 1)}
                    value={p.vansterColId}
                    onChange={(e) => andraPar(i, { vansterColId: (e.currentTarget as HTMLSelectElement).value })}
                  >
                    {vansterKolumner.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </span>
                <span class="parpil" aria-hidden="true">
                  ↔
                </span>
                <span class="parbricka kolkarta__fil-2" title={hoger.name}>
                  <select
                    class="nivarad__kolumn parbricka__val"
                    aria-label={tf('Högerkolumn i par {0}', i + 1)}
                    value={p.hogerColId}
                    onChange={(e) => andraPar(i, { hogerColId: (e.currentTarget as HTMLSelectElement).value })}
                  >
                    {hogerKolumner.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </span>
                <select
                  class="nivarad__kolumn"
                  aria-label={tf('Jämförelse i par {0}', i + 1)}
                  value={p.typ}
                  onChange={(e) => andraPar(i, { typ: (e.currentTarget as HTMLSelectElement).value as Jamfortyp })}
                >
                  {JAMFORTYPER.map((m) => (
                    <option key={m.typ} value={m.typ}>
                      {t(m.etikett)}
                    </option>
                  ))}
                </select>
                <button class="kolrad__oga" aria-label={t('Ta bort kolumnparet')} onClick={() => taBortPar(i)}>
                  ✕
                </button>
              </div>
            </div>
          ))}
          {aktivaPar.length === 0 && (
            <p class="verktyg__sammanfattning">{t('Inga kolumnpar valda. Lägg till minst ett.')}</p>
          )}
          <div class="faltrad">
            <button class="knapp" onClick={laggPar}>
              {t('＋ Lägg till par')}
            </button>
          </div>
        </div>

        <details class="flerval jamfor__svar">
          <summary>
            {t('Så visas svaret')}
            <span class="jamfor__svarnu">
              {' · '}
              {[farga ? t('färgade celler') : null, kolumn ? t('resultatkolumn') : null].filter(Boolean).join(', ') ||
                t('ingenting')}
            </span>
          </summary>
          <label class="kryss">
            <input type="checkbox" checked={farga} onChange={(e) => setFarga((e.currentTarget as HTMLInputElement).checked)} />
            {t('Färga cellerna')}
          </label>
          {farga && (
            <div class="jamfor__underval">
              {(
                [
                  ['skiljer', 'skiljer sig — röd'],
                  ['saknas', 'saknas — orange'],
                  ['lika', 'lika — grön'],
                ] as const
              ).map(([nyckel, etikett]) => (
                <label class="kryss" key={nyckel}>
                  <input
                    type="checkbox"
                    checked={fargaVilka[nyckel]}
                    onChange={(e) => setFargaVilka({ ...fargaVilka, [nyckel]: (e.currentTarget as HTMLInputElement).checked })}
                  />
                  {t(etikett)}
                </label>
              ))}
            </div>
          )}
          <label class="kryss">
            <input type="checkbox" checked={kolumn} onChange={(e) => setKolumn((e.currentTarget as HTMLInputElement).checked)} />
            {t('Resultatkolumn per par')}
          </label>
          {kolumn && !sammaFlik && (
            <div class="jamfor__underval">
              <Val
                varden={[
                  { varde: 'vanster' as Kolumnval, etikett: 'I vänsterfliken' },
                  { varde: 'bada' as Kolumnval, etikett: 'I båda' },
                ]}
                valt={kolumnVar}
                onValj={setKolumnVar}
              />
            </div>
          )}
        </details>

        {dubbelfargade > 0 && (
          <Notis ton="varning">{t('Två par färgar samma kolumn — det sista paret vinner.')}</Notis>
        )}
      </div>
      )}

      <div class="jamfor__rutor">
        <Prov frame={vanster} kolumner={aktivaPar.map((p) => p.vansterColId)} sidor={resultat.map((r) => r.vanster)} farg={1} />
        <Prov frame={hoger} kolumner={aktivaPar.map((p) => p.hogerColId)} sidor={resultat.map((r) => r.hoger)} farg={2} />
        <Skillnader vanster={vanster} hoger={hoger} resultat={resultat} lage={lage} visa={visa} onVisa={setVisa} />
      </div>

      <div class="jamfor__fot">
        <Resultatval
          nyFil={nyFil}
          onVal={setNyFil}
          samma={sammaFlik ? tf('I {0}', vanster.name) : tf('I {0} och {1}', vanster.name, hoger.name)}
          text={
            nyFil
              ? tf('Svaret skrivs i en kopia av {0}. Filerna rörs inte.', vanster.name)
              : t('Ingenting ändras förrän du trycker Jämför. Svaret skrivs i flikarna du valt, och Ctrl+Z tar tillbaka det där.')
          }
        />
        <button class="knapp" onClick={stangJamfor}>
          {t('Avbryt')}
        </button>
        <button class="knapp" disabled={aktivaPar.length === 0} title={t('Se hela resultatet utan att något sparas.')} onClick={() => setGranskar(true)}>
          {t('Förhandsgranska')}
        </button>
        <button
          class="knapp knapp--primar"
          disabled={!skriverNagot}
          title={!skriverNagot ? t('Välj minst ett kolumnpar och ett sätt att visa svaret.') : undefined}
          onClick={kor}
        >
          {t('Jämför')}
        </button>
      </div>
      {granskar && (
        <Forhandsgranskning
          frame={granskning?.frame ?? null}
          cellklass={granskning?.cellklass}
          text={nyFil ? tf('Svaret skrivs i en kopia av {0}. Filerna rörs inte.', vanster.name) : t('Svaret skrivs i flikarna du valt, och Ctrl+Z tar tillbaka det där.')}
          knapp={t('Jämför')}
          kanKora={skriverNagot}
          onKor={kor}
          onTillbaka={() => setGranskar(false)}
        />
      )}
    </div>
  )
}

/**
 * Den nya Jämför-vyn.
 *
 * Till vänster: paren som kort — en blå bricka ur vänsterfilen, en orange ur
 * högerfilen, jämförelsesättet och räknarna (lika, skiljer sig, saknas) på
 * samma rad. Under dem de kolumner som inte är parade än, som brickor i
 * varsin färg: klicka en i varje fil, så blir det ett par. Automatcha parar
 * på innehåll först och namn sedan. Till höger: hur raderna möts och hur
 * svaret ska se ut, som knappar i stället för rullgardiner och kryssrutor.
 */
type Fargval = 'av' | 'skiljerSaknas' | 'skiljer' | 'saknas' | 'alla'
const FARGVAL: readonly { id: Fargval; etikett: string }[] = [
  { id: 'av', etikett: 'Nej' },
  { id: 'skiljerSaknas', etikett: 'Skiljer sig (röd) och saknas (orange)' },
  { id: 'skiljer', etikett: 'Bara skiljer sig (röd)' },
  { id: 'saknas', etikett: 'Bara saknas (orange)' },
  { id: 'alla', etikett: 'Även lika (grön)' },
]

function JamforNy(props: {
  vanster: Frame
  hoger: Frame
  vansterKolumner: readonly Column[]
  hogerKolumner: readonly Column[]
  aktivaPar: readonly Jamforpar[]
  resultat: readonly Parresultat[]
  lage: Jamforlage
  onLage: (l: Jamforlage) => void
  onAndraPar: (i: number, delta: Partial<Jamforpar>) => void
  onTaBortPar: (i: number) => void
  onLaggPar: (v: ColumnId, h: ColumnId) => void
  onLaggParFlera: (par: { vansterColId: ColumnId; hogerColId: ColumnId }[]) => void
  farga: boolean
  onFarga: (v: boolean) => void
  fargaVilka: Record<'skiljer' | 'saknas' | 'lika', boolean>
  onFargaVilka: (v: Record<'skiljer' | 'saknas' | 'lika', boolean>) => void
  kolumn: boolean
  onKolumn: (v: boolean) => void
  kolumnVar: Kolumnval
  onKolumnVar: (v: Kolumnval) => void
  sammaFlik: boolean
  dubbelfargade: number
}) {
  /*
   * Lägga till ett par sker i två lugna steg: först en kolumn ur vänsterfilen,
   * sedan en ur högerfilen. Brickorna syns bara under tiden — alla kolumner
   * på en gång blev "otroligt rörigt" (Tim, 2026-12-27).
   */
  const [laggerTill, setLaggerTill] = useState<{ steg: 'v' | 'h'; vald: ColumnId | null; byt?: number } | null>(null)
  const { vanster, hoger } = props
  const paradeV = new Set(props.aktivaPar.map((p) => p.vansterColId))
  const paradeH = new Set(props.aktivaPar.map((p) => p.hogerColId))
  const lediga = (sida: 'v' | 'h') =>
    (sida === 'v' ? props.vansterKolumner : props.hogerKolumner).filter((c) => !(sida === 'v' ? paradeV : paradeH).has(c.id))
  const klickaBricka = (id: ColumnId) => {
    if (!laggerTill) return
    if (laggerTill.byt !== undefined) {
      // Byter ena sidan i ett par som redan finns.
      props.onAndraPar(laggerTill.byt, laggerTill.steg === 'v' ? { vansterColId: id } : { hogerColId: id })
      setLaggerTill(null)
      return
    }
    if (laggerTill.steg === 'v') {
      setLaggerTill({ steg: 'h', vald: id })
      return
    }
    if (laggerTill.vald !== null) props.onLaggPar(laggerTill.vald, id)
    setLaggerTill(null)
  }
  const automatchaNu = () => {
    const a = lediga('v').map((col) => ({ col, rader: vanster.view }))
    const b = lediga('h').map((col) => ({ col, rader: hoger.view }))
    const par = automatcha(a, b)
    if (par.length === 0) {
      notify(t('Hittade inget att para: inga kolumner med samma värden eller liknande namn.'))
      return
    }
    props.onLaggParFlera(par.map((p) => ({ vansterColId: a[p.a]!.col.id, hogerColId: b[p.b]!.col.id })))
    notify(tf('Automatchade {0}: {1}', formatCount(par.length), par.map((p) => `${a[p.a]!.col.name} ↔ ${b[p.b]!.col.name}`).join(', ')), { tid: 8000 })
  }
  const prov = (col: Column, frame: Frame) => {
    for (let i = 0; i < Math.min(frame.view.length, 20); i++) {
      const v = getCell(col, frame.view[i]!)
      if (v.trim() !== '') return v.length > 40 ? `${v.slice(0, 39)}…` : v
    }
    return ''
  }
  const bricka = (sida: 'v' | 'h', col: Column, frame: Frame) => (
    <button
      key={col.id}
      class={`kolkarta__bricka jamforny__bricka kolkarta__fil-${sida === 'v' ? 1 : 2}`}
      title={prov(col, frame) ? tf('T.ex. {0}', prov(col, frame)) : undefined}
      onClick={() => klickaBricka(col.id)}
    >
      <span class="kolkarta__brickanamn">{col.name}</span>
    </button>
  )
  const ledigaV = lediga('v')
  const ledigaH = lediga('h')
  // Färgvalet är fyra tillstånd i stället för en knapp och tre kryssrutor.
  const fargval: Fargval = !props.farga
    ? 'av'
    : props.fargaVilka.lika
      ? 'alla'
      : props.fargaVilka.skiljer && props.fargaVilka.saknas
        ? 'skiljerSaknas'
        : props.fargaVilka.skiljer
          ? 'skiljer'
          : 'saknas'
  const sattFargval = (v: Fargval) => {
    if (v === 'av') {
      props.onFarga(false)
      return
    }
    props.onFarga(true)
    props.onFargaVilka({ skiljer: v !== 'saknas', saknas: v !== 'skiljer', lika: v === 'alla' })
  }
  const kolumnval = props.kolumn ? props.kolumnVar : 'ingen'
  const sattKolumnval = (v: string) => {
    if (v === 'ingen') {
      props.onKolumn(false)
      return
    }
    props.onKolumn(true)
    props.onKolumnVar(v as Kolumnval)
  }
  const valdNamn = laggerTill?.vald !== null && laggerTill?.vald !== undefined ? (findColumn(vanster, laggerTill.vald)?.name ?? '') : ''
  return (
    <div class="jamforny">
      <div class="jamforny__par">
        <div class="jamforny__rubrik">
          {t('Kolumner som jämförs')}
          <span class="panel__rubrik__antal"> {formatCount(props.aktivaPar.length)}</span>
        </div>
        {props.aktivaPar.length === 0 && <p class="jamforny__tom">{t('Inga kolumnpar valda. Lägg till ett, eller låt Automatcha para.')}</p>}
        {props.aktivaPar.map((p, i) => {
          const cv = findColumn(vanster, p.vansterColId)
          const ch = findColumn(hoger, p.hogerColId)
          const r = props.resultat[i]
          const a = r?.vanster.antal
          const saknas = a ? a[Utfall.saknas] + (props.lage === 'radMotRad' ? r!.hoger.antal[Utfall.saknas] : 0) : 0
          return (
            <div class={`jamforny__parkort${laggerTill?.byt === i ? ' jamforny__parkort--byter' : ''}`} key={`${p.vansterColId}-${p.hogerColId}-${i}`}>
              <button
                class={`kolkarta__bricka jamforny__bricka kolkarta__fil-1${laggerTill?.byt === i && laggerTill.steg === 'v' ? ' kolkarta__bricka--vald' : ''}`}
                title={t('Klicka för att byta kolumn')}
                onClick={() => setLaggerTill(laggerTill?.byt === i && laggerTill.steg === 'v' ? null : { steg: 'v', vald: null, byt: i })}
              >
                <span class="kolkarta__brickanamn">{cv?.name ?? '?'}</span>
                <span class="jamforny__bytpil" aria-hidden="true">▾</span>
              </button>
              <span class="jamforny__pil" aria-hidden="true">↔</span>
              <button
                class={`kolkarta__bricka jamforny__bricka kolkarta__fil-2${laggerTill?.byt === i && laggerTill.steg === 'h' ? ' kolkarta__bricka--vald' : ''}`}
                title={t('Klicka för att byta kolumn')}
                onClick={() => setLaggerTill(laggerTill?.byt === i && laggerTill.steg === 'h' ? null : { steg: 'h', vald: null, byt: i })}
              >
                <span class="kolkarta__brickanamn">{ch?.name ?? '?'}</span>
                <span class="jamforny__bytpil" aria-hidden="true">▾</span>
              </button>
              <select
                class="nivarad__kolumn jamforny__typ"
                aria-label={tf('Jämförelse i par {0}', i + 1)}
                title={t(JAMFORTYPER.find((m) => m.typ === p.typ)?.beskrivning ?? '')}
                value={p.typ}
                onChange={(e) => props.onAndraPar(i, { typ: (e.currentTarget as HTMLSelectElement).value as Jamfortyp })}
              >
                {JAMFORTYPER.map((m) => (
                  <option key={m.typ} value={m.typ}>
                    {t(m.etikett)}
                  </option>
                ))}
              </select>
              {a && (
                <span class="jamforny__tal">
                  <span class="jamforny__pill jamforny__pill--lika">{tf('{0} lika', formatCount(a[Utfall.lika]))}</span>
                  {props.lage === 'radMotRad' && <span class="jamforny__pill jamforny__pill--skiljer">{tf('{0} skiljer sig', formatCount(a[Utfall.skiljer]))}</span>}
                  <span class="jamforny__pill jamforny__pill--saknas">{tf('{0} saknas', formatCount(saknas))}</span>
                </span>
              )}
              <button class="knapp knapp--tyst knapp--ikon jamforny__bort" aria-label={t('Ta bort kolumnparet')} title={t('Ta bort kolumnparet')} onClick={() => props.onTaBortPar(i)}>
                ✕
              </button>
            </div>
          )
        })}
        {laggerTill ? (
          <div class="jamforny__valjare">
            <div class="jamforny__valjrubrik">
              {laggerTill.byt !== undefined ? (
                <>
                  <span class={`kolkarta__filprick kolkarta__fil-${laggerTill.steg === 'v' ? 1 : 2}`} aria-hidden="true" />
                  {tf('Byt till en annan kolumn i {0}', laggerTill.steg === 'v' ? vanster.name : hoger.name)}
                </>
              ) : laggerTill.steg === 'v' ? (
                <>
                  <span class="kolkarta__filprick kolkarta__fil-1" aria-hidden="true" />
                  {tf('Välj kolumn i {0}', vanster.name)}
                </>
              ) : (
                <>
                  <span class="kolkarta__bricka jamforny__bricka jamforny__bricka--stilla kolkarta__fil-1">
                    <span class="kolkarta__brickanamn">{valdNamn}</span>
                  </span>
                  <span class="jamforny__pil" aria-hidden="true">↔</span>
                  <span class="kolkarta__filprick kolkarta__fil-2" aria-hidden="true" />
                  {tf('Välj kolumn i {0}', hoger.name)}
                </>
              )}
              <button class="lank jamforny__avbryt" onClick={() => setLaggerTill(null)}>
                {t('Avbryt')}
              </button>
            </div>
            <div class="jamforny__brickor">
              {(laggerTill.steg === 'v' ? ledigaV : ledigaH).map((c) => bricka(laggerTill.steg, c, laggerTill.steg === 'v' ? vanster : hoger))}
              {(laggerTill.steg === 'v' ? ledigaV : ledigaH).length === 0 && <span class="jamforny__tom">{t('Alla kolumner är redan parade.')}</span>}
            </div>
          </div>
        ) : (
          <div class="jamforny__laggtill">
            <button class="knapp knapp--liten" disabled={ledigaV.length === 0 || ledigaH.length === 0} onClick={() => setLaggerTill({ steg: 'v', vald: null })}>
              {t('＋ Lägg till par')}
            </button>
            <button class="knapp knapp--liten" disabled={ledigaV.length === 0 || ledigaH.length === 0} title={t('Parar det som är kvar: samma värden först, liknande namn sedan.')} onClick={automatchaNu}>
              {t('Automatcha')}
            </button>
            <span class="jamforny__kvar">{tf('{0} kolumner i {1} och {2} i {3} är inte parade.', formatCount(ledigaV.length), vanster.name, formatCount(ledigaH.length), hoger.name)}</span>
          </div>
        )}
      </div>

      <div class="jamforny__svar">
        <div class="jamforny__rubrik">{t('Inställningar')}</div>
        <div class="jamforny__form">
          <div>
            <label class="jamforny__formetikett" for="jamforny-lage">{t('Raderna möts')}</label>
            <select id="jamforny-lage" class="nivarad__kolumn" value={props.lage} onChange={(e) => props.onLage((e.currentTarget as HTMLSelectElement).value as Jamforlage)}>
              <option value="radMotRad">{t('Rad mot rad')}</option>
              <option value="finnsNagonstans">{t('Finns någonstans')}</option>
            </select>
            <div class="jamforny__formhjalp">{t(props.lage === 'radMotRad' ? 'I den ordning raderna visas. Sortera båda filerna lika först.' : 'Varje värde letas upp var som helst i den andra kolumnen.')}</div>
          </div>

          <div>
            <label class="jamforny__formetikett" for="jamforny-farg">{t('Färga cellerna')}</label>
            <select id="jamforny-farg" class="nivarad__kolumn" value={fargval} onChange={(e) => sattFargval((e.currentTarget as HTMLSelectElement).value as Fargval)}>
              {FARGVAL.map((v) => (
                <option key={v.id} value={v.id}>
                  {t(v.etikett)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label class="jamforny__formetikett" for="jamforny-kolumn">{t('Resultatkolumn')}</label>
            <select id="jamforny-kolumn" class="nivarad__kolumn" value={kolumnval} onChange={(e) => sattKolumnval((e.currentTarget as HTMLSelectElement).value)}>
              <option value="ingen">{t('Ingen')}</option>
              {props.sammaFlik ? (
                <option value="vanster">{t('Ja, bredvid')}</option>
              ) : (
                <>
                  <option value="vanster">{t('I vänsterfliken')}</option>
                  <option value="bada">{t('I båda')}</option>
                </>
              )}
            </select>
          </div>
        </div>
        {props.dubbelfargade > 0 && <Notis ton="varning">{t('Två par färgar samma kolumn — det sista paret vinner.')}</Notis>}
      </div>
    </div>
  )
}

/** Räknarna för ett par, som en remsa. */
function Raknare(props: { r: Parresultat; vanster: Frame; hoger: Frame; lage: Jamforlage }) {
  const { r } = props
  const a = r.vanster.antal
  const namnV = findColumn(props.vanster, r.par.vansterColId)?.name ?? ''
  const namnH = findColumn(props.hoger, r.par.hogerColId)?.name ?? ''
  return (
    <>
      <span>
        <strong>
          {namnV} ↔ {namnH}
        </strong>
      </span>
      <span>{tj('{0} lika', <strong>{formatCount(a[Utfall.lika])}</strong>)}</span>
      {props.lage === 'radMotRad' && <span>{tj('{0} skiljer sig', <strong>{formatCount(a[Utfall.skiljer])}</strong>)}</span>}
      <span>{tj('{0} saknas', <strong>{formatCount(a[Utfall.saknas] + r.hoger.antal[Utfall.saknas] * (props.lage === 'radMotRad' ? 1 : 0))}</strong>)}</span>
      {a[Utfall.badaTomma] > 0 && <span>{tj('{0} båda tomma', <strong>{formatCount(a[Utfall.badaTomma])}</strong>)}</span>}
      {a[Utfall.tom] > 0 && <span>{tj('{0} tomma', <strong>{formatCount(a[Utfall.tom])}</strong>)}</span>}
    </>
  )
}

const UTFALLSKLASS: Record<number, string> = {
  [Utfall.lika]: 'fortab__u-lika',
  [Utfall.skiljer]: 'fortab__u-skiljer',
  [Utfall.saknas]: 'fortab__u-saknas',
  [Utfall.badaTomma]: 'fortab__u-lika',
  [Utfall.tom]: 'fortab__u-saknas',
}

/**
 * De första raderna ur en fil, med de jämförda kolumnerna först och
 * utfallet som ton i cellen — samma färger som körningen lägger i rutnätet.
 */
function Prov(props: { frame: Frame; kolumner: readonly ColumnId[]; sidor: readonly Sidoresultat[]; farg: 1 | 2 }) {
  const { frame } = props
  const jamforda = props.kolumner
    .map((id, i) => ({ col: findColumn(frame, id), sida: props.sidor[i] }))
    .filter((x): x is { col: Column; sida: Sidoresultat | undefined } => x.col !== undefined)
  const jamfordaSet = new Set(jamforda.map((x) => x.col.id))
  const ordnade: { col: Column; sida: Sidoresultat | undefined; jamford: boolean }[] = [
    ...jamforda.map((x) => ({ ...x, jamford: true })),
    ...visibleColumns(frame)
      .filter((c) => !jamfordaSet.has(c.id))
      .map((c) => ({ col: c, sida: undefined, jamford: false })),
  ]
  const antal = Math.min(PROVRADER, frame.view.length)
  return (
    <div class={`ruta kolkarta__fil-${props.farg}`}>
      <div class="ruta__rubrik">
        <span class="kolkarta__filprick" aria-hidden="true" />
        {frame.name}
        <span class="panel__rubrik__antal">
          {antal === frame.view.length ? raderText(frame.view.length) : tf('{0} av {1}', formatCount(antal), raderText(frame.view.length))}
        </span>
      </div>
      <div class="ruta__kropp ruta__kropp--tabell">
        <div class="fortab__omslag">
          <table class="fortab">
            <thead>
              <tr>
                {ordnade.map(({ col, jamford }) => (
                  <th key={col.id} class={jamford ? 'fortab__nyckel' : undefined}>
                    {col.name}
                    {jamford && <span class="fortab__nyckelmark"> {t('jämförs')}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: antal }, (_, i) => {
                const r = frame.view[i]!
                return (
                  <tr key={r}>
                    {ordnade.map(({ col, sida }) => {
                      const kod = sida ? sida.utfall[r]! : 0
                      const egen = cellfarg(col.flags[r]!)
                      return (
                        <td
                          key={col.id}
                          class={kod !== 0 ? UTFALLSKLASS[kod] : egen !== 0 ? `fortab__farg-${egen}` : undefined}
                          title={kod !== 0 ? UTFALLSTEXT[kod as Utfallskod] : undefined}
                        >
                          {getCell(col, r)}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/**
 * Skillnaderna, rad för rad: vänstervärdet, högervärdet och utfallet, med
 * de tecken som skiljer markerade. Det är rutan man tittar på när räknarna
 * säger "tre skiljer sig" och man vill veta vilka.
 */
function Skillnader(props: {
  vanster: Frame
  hoger: Frame
  resultat: readonly Parresultat[]
  lage: Jamforlage
  visa: 'alla' | 'skillnader'
  onVisa: (v: 'alla' | 'skillnader') => void
}) {
  const { vanster, hoger, resultat, lage } = props
  const bara = props.visa === 'skillnader'
  const arSkillnad = (kod: number) => kod === Utfall.skiljer || kod === Utfall.saknas || kod === Utfall.tom

  type Rad = { par: Parresultat; v: number | null; h: number | null; kod: Utfallskod; traffar: number | null }
  const rader: Rad[] = []
  const tak = SKILLNADSRADER
  let fler = 0
  for (const r of resultat) {
    if (lage === 'radMotRad') {
      const n = Math.max(vanster.view.length, hoger.view.length)
      for (let i = 0; i < n; i++) {
        const v = vanster.view[i] ?? null
        const h = hoger.view[i] ?? null
        const kod = (v !== null ? r.vanster.utfall[v]! : r.hoger.utfall[h!]!) as Utfallskod
        if (bara && !arSkillnad(kod)) continue
        if (rader.length >= tak) {
          fler += 1
          continue
        }
        rader.push({ par: r, v, h, kod, traffar: null })
      }
    } else {
      for (let i = 0; i < vanster.view.length; i++) {
        const v = vanster.view[i]!
        const kod = r.vanster.utfall[v]! as Utfallskod
        if (bara && !arSkillnad(kod)) continue
        if (rader.length >= tak) {
          fler += 1
          continue
        }
        rader.push({ par: r, v, h: null, kod, traffar: r.vanster.traffar![v]! })
      }
    }
  }

  return (
    <div class="ruta">
      <div class="ruta__rubrik">
        {t('Skillnaderna')}
        <span class="jamfor__visa">
          <Val
            varden={[
              { varde: 'skillnader' as const, etikett: 'Bara skillnader' },
              { varde: 'alla' as const, etikett: 'Alla rader' },
            ]}
            valt={props.visa}
            onValj={props.onVisa}
          />
        </span>
      </div>
      <div class="ruta__kropp ruta__kropp--tabell">
        {resultat.length === 0 ? (
          <p class="restlista__tom">{t('Välj ett kolumnpar, så visas skillnaderna här.')}</p>
        ) : rader.length === 0 ? (
          <p class="restlista__tom">{t(bara ? 'Inga skillnader.' : 'Inga rader att visa.')}</p>
        ) : (
          <div class="fortab__omslag">
            <table class="fortab">
              <thead>
                <tr>
                  <th>{t('Rad')}</th>
                  <th>{vanster.name}</th>
                  <th>{hoger.name}</th>
                  {lage === 'radMotRad' && <th>{t('Rad')}</th>}
                  <th>{t('Utfall')}</th>
                </tr>
              </thead>
              <tbody>
                {rader.map((rad, i) => {
                  const colV = findColumn(vanster, rad.par.par.vansterColId)!
                  const colH = findColumn(hoger, rad.par.par.hogerColId)!
                  const vText = rad.v === null ? '' : getCell(colV, rad.v)
                  const hText = rad.h === null ? '' : getCell(colH, rad.h)
                  const typ = rad.par.par.typ as Matchningstyp
                  const avvikelse =
                    rad.kod === Utfall.skiljer ? nyckelavvikelse(normalisera(vText, typ), normalisera(hText, typ)) : null
                  return (
                    <tr key={i}>
                      <td class="fortab__rad">{rad.v === null ? '—' : radnummer(vanster, rad.v)}</td>
                      <td class={UTFALLSKLASS[rad.kod]}>
                        {rad.v === null ? <em>{t('ingen rad')}</em> : markera(vText, normalisera(vText, typ), avvikelse?.v ?? null)}
                      </td>
                      <td class={UTFALLSKLASS[rad.kod]}>
                        {lage === 'finnsNagonstans'
                          ? rad.traffar === 0
                            ? <em>{t('finns inte')}</em>
                            : tf('finns {0} gånger', formatCount(rad.traffar ?? 0))
                          : rad.h === null
                            ? <em>{t('ingen rad')}</em>
                            : markera(hText, normalisera(hText, typ), avvikelse?.h ?? null)}
                      </td>
                      {lage === 'radMotRad' && <td class="fortab__rad">{rad.h === null ? '—' : radnummer(hoger, rad.h)}</td>}
                      <td>{UTFALLSTEXT[rad.kod]}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {fler > 0 && (
              <p class="verktyg__sammanfattning">{tf('och {0} till', raderText(fler))}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/** Radens nummer i källfilen, eller vy-platsen för en tillagd rad. */
function radnummer(frame: Frame, rad: number): string {
  const s = frame.sourceRow[rad] ?? 0
  return s === 0 ? `+${rad + 1}` : String(s)
}

/**
 * Värdet med de tecken som skiljer markerade.
 *
 * Avvikelsen räknas på de normaliserade formerna, som är det jämförelsen
 * såg. Är råtexten en annan (`Öberg` mot `oberg`) visas råtexten och
 * markeringen får gälla ungefär — den pekar ut var, inte exakt vilka tecken.
 */
function markera(rå: string, norm: string, span: [number, number] | null) {
  if (!span || rå.length !== norm.length) return rå
  const [a, b] = span
  return (
    <>
      {rå.slice(0, a)}
      <mark>{rå.slice(a, b)}</mark>
      {rå.slice(b)}
    </>
  )
}
