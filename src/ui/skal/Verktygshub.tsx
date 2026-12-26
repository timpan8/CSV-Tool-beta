import { useMemo, useState } from 'preact/hooks'
import type { Column, Frame } from '../../core/types.js'
import { findEmptyColumns, findEmptyRows, visibleColumns } from '../../core/frame/frame.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import { formatCount } from '../../core/locale/sv.js'
import { STADNINGAR, type Stadning } from '../../core/ops/clean.js'
import { TOMT_FILTER, aktivaRegler } from '../../core/ops/filter.js'
import { stadaKolumner, taBortTommaKolumner, taBortTommaRader } from '../../state/edits.js'
import { notify, undo, type Tab } from '../../state/store.js'
import { oppnaVy } from '../../state/vylage.js'
import { celler, kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { VERKTYG, ordnaVerktyg, type Verktygsnamn } from '../verktyg.jsx'
import { Verktygsyta } from '../yta/Verktygsyta.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * Verktygsstället: alla verktyg på ett ställe, med vad de gör bredvid.
 *
 * Förut låg samma saker på fyra ställen — två menyer överst, kolumnrubrikens
 * meny och paletten — och ingen av dem sa vad ett verktyg gör förrän man
 * öppnat det. Här står de under fyra rubriker som svarar på *vad vill jag
 * göra*: städa, ordna, göra något med kolumnen, göra något med filen.
 *
 * **Städa** är ett kort och inte sex menyval: kryssa i vad som ska göras, se
 * hur många celler det rör, tryck en gång. Siffrorna räknas på riktigt innan
 * något händer, så en städning som inte skulle ändra någonting står med 0 och
 * går att hoppa över med gott samvete.
 *
 * Sökrutan överst filtrerar listan på namn och beskrivning. Den är för den som
 * vet ungefär vad saken heter men inte var den står.
 */

/** De tre städningarna som aldrig ändrar betydelsen av ett värde. */
const SAKRA = new Set(['trim', 'collapse', 'invisible'])
/** De som byter skiftläge: bara på en kolumn, aldrig på hela filen. */
const SKIFTLAGE = new Set(['upper', 'lower', 'title'])

/** Över så här många celler räknas inte förhandssiffrorna; då står bara namnen. */
const RAKNETAK = 2_000_000

interface Rad {
  id: string
  etikett: string
  skal?: string
  marke?: string
  kor: () => void
  /** Sökord utöver etikett och skäl. */
  ord?: string
}

export function Verktygshub({
  tab,
  frame,
  rev,
  aktivKolumn,
  hubFokus,
  setSammanfatta,
  setProfilerOppna,
  setDopOmFlikId,
  setExportOppen,
  oppnaTabellverktyg,
  oppnaVerktyg,
  dopOmKolumn,
  vaxlaDold,
  taBortKolumn,
  onStang,
}: Pick<
  SkalLage,
  'rev' | 'hubFokus' | 'setSammanfatta' | 'setProfilerOppna' | 'setDopOmFlikId' | 'setExportOppen'
> &
  Pick<Handlingar, 'oppnaTabellverktyg' | 'oppnaVerktyg' | 'dopOmKolumn' | 'vaxlaDold' | 'taBortKolumn'> & {
    tab: Tab
    frame: Frame
    aktivKolumn: Column | null
    onStang: () => void
  }) {
  const [sok, setSok] = useState('')
  const [omfang, setOmfang] = useState<'fil' | 'kolumn'>('fil')
  const [valda, setValda] = useState<Set<string>>(() => new Set(SAKRA))
  const [tommaRader, setTommaRader] = useState(false)
  const [tommaKolumner, setTommaKolumner] = useState(false)

  const synliga = useMemo(() => visibleColumns(frame), [frame, rev])
  const stadKolumner = omfang === 'kolumn' && aktivKolumn ? [aktivKolumn] : synliga

  /** Hur många celler varje städning skulle ändra, eller null när filen är för stor för att räkna. */
  const antal = useMemo(() => {
    if (frame.rowCount * stadKolumner.length > RAKNETAK) return null
    const ut = new Map<string, number>()
    for (const s of STADNINGAR) {
      if (SKIFTLAGE.has(s.id) && omfang === 'fil') continue
      let n = 0
      for (const col of stadKolumner) {
        // Per unikt värde, inte per cell: ordboken säger vilka koder som ändras.
        const andras = new Uint8Array(col.dict.length)
        for (let k = 1; k < col.dict.length; k++) {
          const v = col.dict[k]!
          if (s.fn(v) !== v) andras[k] = 1
        }
        for (let r = 0; r < frame.rowCount; r++) if (andras[col.codes[r]!]) n++
      }
      ut.set(s.id, n)
    }
    return ut
  }, [frame, rev, omfang, aktivKolumn?.id])

  const tommaR = useMemo(() => findEmptyRows(frame).length, [frame, rev])
  const tommaK = useMemo(() => findEmptyColumns(frame).length, [frame, rev])

  const stadningar = STADNINGAR.filter((s) => (omfang === 'fil' ? !SKIFTLAGE.has(s.id) : true))
  const summa = stadningar
    .filter((s) => valda.has(s.id))
    .reduce((n, s) => n + (antal?.get(s.id) ?? 0), 0)
  const attGora =
    stadningar.some((s) => valda.has(s.id) && (antal === null || (antal.get(s.id) ?? 0) > 0)) ||
    (omfang === 'fil' && ((tommaRader && tommaR > 0) || (tommaKolumner && tommaK > 0)))

  const stada = () => {
    const delar: string[] = []
    for (const s of stadningar) {
      if (!valda.has(s.id)) continue
      const n = stadaKolumner(tab, stadKolumner, s)
      if (n > 0) delar.push(`${t(s.etikett).toLowerCase()}: ${celler(n)}`)
    }
    if (omfang === 'fil' && tommaRader) {
      const n = taBortTommaRader(tab)
      if (n > 0) delar.push(tf('{0} tomma rader bort', formatCount(n)))
    }
    if (omfang === 'fil' && tommaKolumner) {
      const n = taBortTommaKolumner(tab)
      if (n > 0) delar.push(tf('{0} tomma kolumner bort', formatCount(n)))
    }
    if (delar.length === 0) {
      notify(t('Inget att städa: allt var redan rent.'))
      return
    }
    notify(`${t('Städat')} — ${delar.join(', ')}.`, {
      atgard: { etikett: t('Ångra'), kor: () => undo(tab) },
    })
  }

  const vaxla = (id: string) =>
    setValda((v) => {
      const ny = new Set(v)
      if (ny.has(id)) ny.delete(id)
      else ny.add(id)
      return ny
    })

  /* ---------- Listorna ---------- */

  const sortering = tab.viewSpec.sortering?.length ?? 0
  const regler = aktivaRegler(frame, tab.viewSpec.filter ?? TOMT_FILTER).length
  const ordna: Rad[] = [
    {
      id: 'sortera',
      etikett: t('Sortera'),
      skal: t('En eller flera nivåer, A→Ö eller Ö→A. Ändrar bara ordningen du ser.'),
      marke: sortering > 0 ? tf('{0} nivåer', formatCount(sortering)) : undefined,
      ord: 'sort ordning',
      kor: () => oppnaTabellverktyg('sortera'),
    },
    {
      id: 'filter',
      etikett: t('Filter'),
      skal: t('Visa bara raderna som stämmer med dina regler.'),
      marke: regler > 0 ? tf('{0} regler', formatCount(regler)) : undefined,
      ord: 'urval regler',
      kor: () => oppnaTabellverktyg('filter'),
    },
    {
      id: 'dubbletter',
      etikett: t('Dubbletter'),
      skal: t('Hitta rader som är lika i det du väljer, och ta bort de överflödiga.'),
      marke: tab.viewSpec.dubbletter ? t('på') : undefined,
      ord: 'duplicate lika kopior',
      kor: () => oppnaTabellverktyg('dubbletter'),
    },
    {
      id: 'gruppera',
      etikett: t('Gruppera och summera'),
      skal: t('En rad per grupp med antal och summor, i en ny flik.'),
      ord: 'summa antal group',
      kor: () => setSammanfatta({ startkolumn: aktivKolumn?.id ?? null }),
    },
  ]

  const profil = useMemo(() => (aktivKolumn ? innehallsprofil(aktivKolumn) : null), [aktivKolumn, rev])
  const ordning = profil ? ordnaVerktyg(profil) : null
  const kolumnrad = (namn: Verktygsnamn, etikett: string, skal?: string): Rad => ({
    id: `verktyg:${namn}`,
    etikett: etikett.replace(/…$/, ''),
    skal,
    kor: () => aktivKolumn && oppnaVerktyg(namn, [aktivKolumn.id]),
  })
  const kolumn: Rad[] = aktivKolumn
    ? [
        ...(ordning?.passande.map((p) => kolumnrad(p.post.namn, t(p.post.etikett), p.skal)) ?? []),
        ...(ordning?.ovriga ?? VERKTYG).map((v) => kolumnrad(v.namn, t(v.etikett), BESKRIVNING[v.namn] && t(BESKRIVNING[v.namn]!))),
      ]
    : []
  const passande = new Set(ordning?.passande.map((p) => `verktyg:${p.post.namn}`) ?? [])

  const fil: Rad[] = [
    {
      id: 'oversikt',
      etikett: t('Kolumnöversikt'),
      skal: t('Vad är det här för fil? Typ, ifyllt och unika värden per kolumn, med förslag.'),
      ord: 'överblick profil typer',
      kor: () => oppnaVy({ typ: 'oversikt' }),
    },
    {
      id: 'profiler',
      etikett: t('Profiler'),
      skal: t('Spara arbetsgången och kör om den på nästa fil.'),
      ord: 'makro spara steg',
      kor: () => setProfilerOppna(true),
    },
    {
      id: 'namn',
      etikett: t('Byt namn på filen'),
      skal: undefined,
      ord: 'döp rename',
      kor: () => setDopOmFlikId(tab.id),
    },
    {
      id: 'export',
      etikett: t('Exportera'),
      skal: t('Skriv ut filen som Excel eller CSV.'),
      ord: 'ladda ner spara xlsx',
      kor: () => setExportOppen(true),
    },
  ]

  const q = sok.trim().toLocaleLowerCase('sv')
  const traff = (r: Rad) =>
    q === '' || `${r.etikett} ${r.skal ?? ''} ${r.ord ?? ''}`.toLocaleLowerCase('sv').includes(q)
  const stadTraff = (s: Stadning) =>
    q === '' || `${t(s.etikett)} ${t(s.beskrivning)} städa`.toLocaleLowerCase('sv').includes(q)
  const visaStada = q === '' || stadningar.some(stadTraff) || 'städa tomma rader'.includes(q)

  const lista = (rubrik: string, rader: Rad[], klass = '') => {
    const synligaRader = rader.filter(traff)
    if (synligaRader.length === 0) return null
    return (
      <section class={`hub__del${klass}`}>
        <h3 class="hub__rubrik">{rubrik}</h3>
        <ul class="hub__lista">
          {synligaRader.map((r) => (
            <li key={r.id}>
              <button class={`hub__rad${passande.has(r.id) ? ' hub__rad--passar' : ''}`} onClick={r.kor}>
                <span class="hub__namn">
                  {r.etikett}
                  {r.marke && <span class="hub__marke">{r.marke}</span>}
                </span>
                {r.skal && <span class="hub__skal">{r.skal}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const stadakort = visaStada && (
    <section class="hub__del hub__del--stada">
      <h3 class="hub__rubrik">{t('Städa')}</h3>
      <div class="hub__omfang" role="radiogroup" aria-label={t('Vad som städas')}>
        <button
          class={`val__knapp${omfang === 'fil' ? ' val__knapp--vald' : ''}`}
          role="radio"
          aria-checked={omfang === 'fil'}
          onClick={() => setOmfang('fil')}
        >
          {t('Hela filen')}
        </button>
        <button
          class={`val__knapp${omfang === 'kolumn' ? ' val__knapp--vald' : ''}`}
          role="radio"
          aria-checked={omfang === 'kolumn'}
          disabled={!aktivKolumn}
          onClick={() => setOmfang('kolumn')}
        >
          {aktivKolumn ? tf('Kolumnen {0}', aktivKolumn.name) : t('Kolumnen')}
        </button>
      </div>
      <ul class="hub__kryss">
        {stadningar.filter(stadTraff).map((s) => {
          const n = antal?.get(s.id)
          return (
            <li key={s.id}>
              <label class={`hub__stad${n === 0 ? ' hub__stad--tom' : ''}`} title={t(s.beskrivning)}>
                <input type="checkbox" checked={valda.has(s.id)} onChange={() => vaxla(s.id)} />
                <span class="hub__stadnamn">{t(s.etikett)}</span>
                <span class="hub__antal">{n === undefined ? '' : n === 0 ? '–' : celler(n)}</span>
              </label>
            </li>
          )
        })}
        {omfang === 'fil' && (
          <>
            <li>
              <label class={`hub__stad${tommaR === 0 ? ' hub__stad--tom' : ''}`}>
                <input type="checkbox" checked={tommaRader} onChange={() => setTommaRader(!tommaRader)} />
                <span class="hub__stadnamn">{t('Ta bort helt tomma rader')}</span>
                <span class="hub__antal">{tommaR === 0 ? '–' : raderText(tommaR)}</span>
              </label>
            </li>
            <li>
              <label class={`hub__stad${tommaK === 0 ? ' hub__stad--tom' : ''}`}>
                <input type="checkbox" checked={tommaKolumner} onChange={() => setTommaKolumner(!tommaKolumner)} />
                <span class="hub__stadnamn">{t('Ta bort helt tomma kolumner')}</span>
                <span class="hub__antal">{tommaK === 0 ? '–' : kolumnerText(tommaK)}</span>
              </label>
            </li>
          </>
        )}
      </ul>
      <div class="hub__stadfot">
        <span class="verktyg__sammanfattning">
          {antal === null
            ? t('Filen är för stor för att räkna i förväg.')
            : summa === 0 && !attGora
              ? t('Inget av det ikryssade skulle ändra något.')
              : tf('{0} ändras. Går att ångra.', celler(summa))}
        </span>
        <button class="knapp knapp--primar" disabled={!attGora} onClick={stada}>
          {t('Städa')}
        </button>
      </div>
    </section>
  )

  const kolumndel = aktivKolumn && (
    <>
      {lista(tf('Kolumnen {0}', aktivKolumn.name), kolumn, ' hub__del--kolumn')}
      {q === '' && (
        <div class="hub__smatt">
          <button class="lank" onClick={() => dopOmKolumn(aktivKolumn.id)}>
            {t('Byt namn…')}
          </button>
          <button class="lank" onClick={() => vaxlaDold(aktivKolumn.id)}>
            {t(aktivKolumn.hidden ? 'Visa kolumnen' : 'Dölj kolumnen')}
          </button>
          <button class="lank lank--fara" onClick={() => taBortKolumn(aktivKolumn.id)}>
            {t('Ta bort kolumnen')}
          </button>
        </div>
      )}
    </>
  )

  return (
    <Verktygsyta yta="panel" titel={t('Verktyg')} onStang={onStang} fot={{}}>
      <div class="hub">
        <input
          class="hub__sok"
          type="search"
          placeholder={t('Vad vill du göra?')}
          value={sok}
          onInput={(e) => setSok((e.currentTarget as HTMLInputElement).value)}
        />
        {hubFokus === 'kolumn' ? (
          <>
            {kolumndel}
            {stadakort}
            {lista(t('Ordna'), ordna)}
          </>
        ) : (
          <>
            {stadakort}
            {lista(t('Ordna'), ordna)}
            {kolumndel}
          </>
        )}
        {lista(t('Filen'), fil)}
        {q !== '' && !visaStada && ordna.concat(kolumn, fil).every((r) => !traff(r)) && (
          <p class="verktyg__sammanfattning">{tf('Inget verktyg heter något med ”{0}”.', sok.trim())}</p>
        )}
      </div>
    </Verktygsyta>
  )
}

/** En rad om vad varje kolumnverktyg gör, för de som inte föreslås av innehållet. */
const BESKRIVNING: Partial<Record<Verktygsnamn, string>> = {
  datum: 'Läs datum skrivna på olika sätt och skriv dem på ett.',
  tal: 'Läs tal med mellanslag, komma och valuta, och skriv dem rent.',
  telefon: 'Skriv telefonnummer på samma sätt, med eller utan landskod.',
  epost: 'Gör förnamn och efternamn av en e-postadress.',
  dela: 'Dela en kolumn i flera, vid ett tecken eller ett mönster.',
  tillrader: 'Gör en rad per värde när en cell rymmer flera.',
  slaihop: 'Bygg en ny kolumn ur andra, som {Förnamn} {Efternamn}.',
  rakna: 'Räkna med kolumnerna: summa, skillnad, procent.',
  ersatt: 'Sök ett värde eller mönster och ersätt det.',
}
