import { useMemo, useState } from 'preact/hooks'
import type { Column, Frame } from '../../core/types.js'
import { findEmptyColumns, findEmptyRows, visibleColumns } from '../../core/frame/frame.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import { formatCount } from '../../core/locale/sv.js'
import { STADNINGAR, type Stadning } from '../../core/ops/clean.js'
import { stadaKolumner, taBortTommaKolumner, taBortTommaRader } from '../../state/edits.js'
import { notify, undo, type Tab } from '../../state/store.js'
import { celler, kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { VERKTYG, ordnaVerktyg, type Verktygsnamn } from '../verktyg.jsx'
import { Verktygsyta } from '../yta/Verktygsyta.js'
import { Verktygsikon } from './ikoner.jsx'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * De två panelerna som verktygsremsan öppnar utöver sortering, filter och
 * dubbletter: **Städa** och **kolumnens verktyg**.
 *
 * Förut var det här en enda lång lista med allt — Tim kallade den
 * överväldigande, och den låg dessutom bakom en knapp. Nu står verktygen
 * synliga som kort i remsan ovanför tabellen (`Verktygsremsa`), och panelen
 * visar bara det man klickade på.
 */

/** De tre städningarna som aldrig ändrar betydelsen av ett värde. */
export const SAKRA = new Set(['trim', 'collapse', 'invisible'])
/** De som byter skiftläge: bara på en kolumn, aldrig på hela filen. */
const SKIFTLAGE = new Set(['upper', 'lower', 'title'])

/** Över så här många celler räknas inte förhandssiffrorna; då står bara namnen. */
const RAKNETAK = 2_000_000

/**
 * Hur många celler en städning skulle ändra i kolumnerna, eller null när
 * filen är för stor för att räkna i förväg.
 *
 * Räknas per unikt värde och inte per cell: ordboken säger vilka koder som
 * ändras, och raderna räknas bara.
 */
export function raknaStadning(frame: Frame, kolumner: readonly Column[], s: Stadning): number | null {
  if (frame.rowCount * kolumner.length > RAKNETAK) return null
  let n = 0
  for (const col of kolumner) {
    const andras = new Uint8Array(col.dict.length)
    for (let k = 1; k < col.dict.length; k++) {
      const v = col.dict[k]!
      if (s.fn(v) !== v) andras[k] = 1
    }
    for (let r = 0; r < frame.rowCount; r++) if (andras[col.codes[r]!]) n++
  }
  return n
}

/* ---------- Städa ---------- */

export function Stadapanel({
  tab,
  frame,
  rev,
  aktivKolumn,
  onStang,
}: Pick<SkalLage, 'rev'> & { tab: Tab; frame: Frame; aktivKolumn: Column | null; onStang: () => void }) {
  const [omfang, setOmfang] = useState<'fil' | 'kolumn'>('fil')
  const [valda, setValda] = useState<Set<string>>(() => new Set(SAKRA))
  const [tommaRader, setTommaRader] = useState(false)
  const [tommaKolumner, setTommaKolumner] = useState(false)

  const synliga = useMemo(() => visibleColumns(frame), [frame, rev])
  const stadKolumner = omfang === 'kolumn' && aktivKolumn ? [aktivKolumn] : synliga
  const stadningar = STADNINGAR.filter((s) => (omfang === 'fil' ? !SKIFTLAGE.has(s.id) : true))

  const antal = useMemo(() => {
    const ut = new Map<string, number>()
    for (const s of stadningar) {
      const n = raknaStadning(frame, stadKolumner, s)
      if (n === null) return null
      ut.set(s.id, n)
    }
    return ut
  }, [frame, rev, omfang, aktivKolumn?.id])
  const tommaR = useMemo(() => findEmptyRows(frame).length, [frame, rev])
  const tommaK = useMemo(() => findEmptyColumns(frame).length, [frame, rev])

  const summa = stadningar.filter((s) => valda.has(s.id)).reduce((n, s) => n + (antal?.get(s.id) ?? 0), 0)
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
    notify(`${t('Städat')} — ${delar.join(', ')}.`, { atgard: { etikett: t('Ångra'), kor: () => undo(tab) } })
  }

  const vaxla = (id: string) =>
    setValda((v) => {
      const ny = new Set(v)
      if (ny.has(id)) ny.delete(id)
      else ny.add(id)
      return ny
    })

  // Beskrivningen står under namnet, inte bara som tooltip: man ska se vad
  // varje städning gör utan att hovra.
  const rad = (id: string, namn: string, n: number | null | undefined, pa: boolean, byt: () => void, text?: string) => (
    <li key={id}>
      <label class={`hub__stad${n === 0 ? ' hub__stad--tom' : ''}`}>
        <input type="checkbox" checked={pa} onChange={byt} />
        <span class="hub__stadnamn">{namn}</span>
        <span class="hub__antal">{n === null || n === undefined ? '' : n === 0 ? '–' : celler(n)}</span>
        {text && <span class="hub__stadtext">{text}</span>}
      </label>
    </li>
  )

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Städa')}
      underrubrik={
        antal === null
          ? t('Filen är för stor för att räkna i förväg.')
          : summa === 0 && !attGora
            ? t('Inget av det ikryssade skulle ändra något.')
            : tf('{0} ändras. Går att ångra.', celler(summa))
      }
      onStang={onStang}
      fot={{ primar: { etikett: t('Städa'), kan: attGora, kor: stada } }}
    >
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
        {stadningar.map((s) => rad(s.id, t(s.etikett), antal?.get(s.id), valda.has(s.id), () => vaxla(s.id), t(s.beskrivning)))}
        {omfang === 'fil' && (
          <>
            {rad('tomma-rader', t('Ta bort helt tomma rader'), tommaR, tommaRader, () => setTommaRader(!tommaRader), t('Rader där varje cell är tom.'))}
            {rad('tomma-kolumner', t('Ta bort helt tomma kolumner'), tommaK, tommaKolumner, () => setTommaKolumner(!tommaKolumner), t('Kolumner utan ett enda värde.'))}
          </>
        )}
      </ul>
      <p class="verktyg__sammanfattning">
        {t('Siffran är hur många celler som skulle ändras. Ett streck betyder att det redan är rent.')}
      </p>
    </Verktygsyta>
  )
}

/* ---------- Kolumnens verktyg ---------- */

/** En rad om vad varje kolumnverktyg gör, för de som inte föreslås av innehållet. */
const BESKRIVNING: Record<Verktygsnamn, string> = {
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

/** Verktygen i grupper efter vad de gör med kolumnen. */
const GRUPPER: { rubrik: string; verktyg: Verktygsnamn[] }[] = [
  { rubrik: 'Skriv om värdena', verktyg: ['datum', 'tal', 'telefon'] },
  { rubrik: 'Dela upp', verktyg: ['dela', 'tillrader'] },
  { rubrik: 'Nya kolumner ur den här', verktyg: ['epost', 'slaihop', 'rakna'] },
  { rubrik: 'Byt ut', verktyg: ['ersatt'] },
]

export function Kolumnverktyg({
  rev,
  kolumn,
  oppnaVerktyg,
  dopOmKolumn,
  vaxlaDold,
  taBortKolumn,
  onStang,
}: Pick<SkalLage, 'rev'> &
  Pick<Handlingar, 'oppnaVerktyg' | 'dopOmKolumn' | 'vaxlaDold' | 'taBortKolumn'> & {
    kolumn: Column
    onStang: () => void
  }) {
  const ordning = useMemo(() => ordnaVerktyg(innehallsprofil(kolumn)), [kolumn, rev])
  const passande = new Set(ordning.passande.map((p) => p.post.namn))
  const kort = (namn: Verktygsnamn, etikett: string, skal: string, passar: boolean) => (
    <button
      key={namn}
      class={`kolverktyg__kort${passar ? ' kolverktyg__kort--passar' : ''}`}
      onClick={() => oppnaVerktyg(namn, [kolumn.id])}
    >
      <Verktygsikon namn={namn} />
      <span class="kolverktyg__text">
        <b>
          {etikett.replace(/…$/, '')}
          {passar && <span class="kolverktyg__marke">{t('Passar')}</span>}
        </b>
        <span>{skal}</span>
      </span>
    </button>
  )
  // Grupperna håller ihop det som liknar varandra, som de två Dela-verktygen.
  const grupper = GRUPPER.map((g) => ({
    ...g,
    verktyg: g.verktyg.filter((n) => !passande.has(n)),
  })).filter((g) => g.verktyg.length > 0)
  return (
    <Verktygsyta
      yta="panel"
      titel={kolumn.name}
      underrubrik={
        ordning.passande.length > 0
          ? t('Det som passar innehållet står först.')
          : t('Inget verktyg sticker ut för den här kolumnen.')
      }
      onStang={onStang}
      fot={{}}
    >
      {ordning.passande.length > 0 && (
        <div class="kolverktyg kolverktyg--passar">
          <div class="kolverktyg__rubrik">{t('Passar den här kolumnen')}</div>
          {ordning.passande.map((p) => kort(p.post.namn, t(p.post.etikett), p.skal, true))}
        </div>
      )}
      {grupper.map((g) => (
        <div class="kolverktyg" key={g.rubrik}>
          <div class="kolverktyg__rubrik">{t(g.rubrik)}</div>
          {g.verktyg.map((n) => {
            const v = VERKTYG.find((x) => x.namn === n)!
            return kort(n, t(v.etikett), t(BESKRIVNING[n]), false)
          })}
        </div>
      ))}
      <div class="hub__smatt">
        <button class="lank" onClick={() => dopOmKolumn(kolumn.id)}>
          {t('Byt namn…')}
        </button>
        <button class="lank" onClick={() => vaxlaDold(kolumn.id)}>
          {t(kolumn.hidden ? 'Visa kolumnen' : 'Dölj kolumnen')}
        </button>
        <button class="lank lank--fara" onClick={() => taBortKolumn(kolumn.id)}>
          {t('Ta bort kolumnen')}
        </button>
      </div>
    </Verktygsyta>
  )
}

export { VERKTYG, kolumnerText, raderText }
