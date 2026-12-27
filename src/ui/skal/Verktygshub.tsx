import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import type { Column, Frame } from '../../core/types.js'
import { findEmptyColumns, findEmptyRows, visibleColumns } from '../../core/frame/frame.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import { formatCount } from '../../core/locale/sv.js'
import { STADNINGAR, type Stadning } from '../../core/ops/clean.js'
import { stadaKolumner, taBortKolumner, taBortTommaKolumner, taBortTommaRader } from '../../state/edits.js'
import { redanAutomatiskt, stadaUrMinnet, type Stadval } from './minne.js'
import { beskrivSteg } from '../../core/ops/profil.js'
import { matchaMinne, minneslage, minnestraffFor, type Radminne } from '../../state/minne.js'
import { notify, tabs, undo, type Tab } from '../../state/store.js'
import { celler, filer as filerText, kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { VERKTYG, ordnaVerktyg, type Verktygsnamn } from '../verktyg.jsx'
import { Verktygsyta } from '../yta/Verktygsyta.js'
import { Teckenikon, Verktygsikon } from './ikoner.jsx'
import { Val } from '../parts.jsx'
import type { Handlingar } from './handlingar.js'
import { nuLage, type SkalLage } from './lage.js'
import { rect } from '../../state/selection.js'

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

/** Tecknet på varje städnings kort. */
const STADTECKEN: Record<string, { tecken: string; storlek?: number }> = {
  trim: { tecken: '⎵a⎵', storlek: 9 },
  collapse: { tecken: 'a␣b', storlek: 9 },
  invisible: { tecken: '¶', storlek: 13 },
  upper: { tecken: 'AB' },
  lower: { tecken: 'ab' },
  title: { tecken: 'Ab' },
  'tomma-rader': { tecken: '≡', storlek: 14 },
  'tomma-kolumner': { tecken: '|||', storlek: 11 },
  'minne-rader': { tecken: '≡', storlek: 14 },
  'minne-kolumner': { tecken: '|||', storlek: 11 },
  'minne-ordning': { tecken: '⇄', storlek: 13 },
  'minne-andra': { tecken: '⧉', storlek: 13 },
  'minne-verktyg': { tecken: '✦', storlek: 13 },
}

/** Grupperna i panelen, i den ordning de står. */
const STADGRUPPER: { rubrik: string; ider: string[] }[] = [
  { rubrik: 'Blanksteg och osynligt', ider: ['trim', 'collapse', 'invisible'] },
  { rubrik: 'Skiftläge', ider: ['upper', 'lower', 'title'] },
  { rubrik: 'Tomt', ider: ['tomma-rader', 'tomma-kolumner'] },
]

const EXEMPELTAK = 3

/**
 * Upp till `tak` värden som städningen skulle ändra, med resultatet.
 * Räknas på ordboken: varje värde en gång, hur många celler det än står i.
 */
function exempelStadning(kolumner: readonly Column[], s: Stadning, tak: number): { fore: string; efter: string }[] {
  const ut: { fore: string; efter: string }[] = []
  const sedda = new Set<string>()
  for (const col of kolumner) {
    for (let k = 1; k < col.dict.length && ut.length < tak; k++) {
      const v = col.dict[k]!
      if (sedda.has(v)) continue
      const e = s.fn(v)
      if (e !== v) {
        sedda.add(v)
        ut.push({ fore: v, efter: e })
      }
    }
    if (ut.length >= tak) break
  }
  return ut
}

/** Gör blanksteg och osynliga tecken synliga i ett exempel. */
function synligt(v: string): string {
  return v
    .replace(/ /g, '␣')
    .replace(/\u00a0/g, '⍽')
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '◌')
    .replace(/\t/g, '⇥')
}

export function Stadapanel({
  tab,
  frame,
  rev,
  aktivKolumn,
  onStang,
  onVisaMinnet,
}: Pick<SkalLage, 'rev'> & {
  tab: Tab
  frame: Frame
  aktivKolumn: Column | null
  onStang: () => void
  onVisaMinnet: () => void
}) {
  const [omfang, setOmfang] = useState<'fil' | 'kolumn'>('fil')
  // Ur Minnet är förkryssat: det är poster man själv lagt in (Tim, 2026-12-26).
  const [valda, setValda] = useState<Set<string>>(() => new Set([...SAKRA, 'minne-ordning']))

  // Byter man kolumn medan panelen står uppe vill man städa den: omfånget
  // följer med till kolumnen. Första renderingen räknas inte.
  const forraKolumn = useRef(aktivKolumn?.id ?? null)
  useEffect(() => {
    if (aktivKolumn && aktivKolumn.id !== forraKolumn.current) setOmfang('kolumn')
    forraKolumn.current = aktivKolumn?.id ?? null
  }, [aktivKolumn?.id])

  const synliga = useMemo(() => visibleColumns(frame), [frame, rev])
  const stadKolumner = omfang === 'kolumn' && aktivKolumn ? [aktivKolumn] : synliga
  // Skiftläge bara per kolumn: VERSALER över en hel fil är sällan meningen.
  const stadningar = STADNINGAR.filter((s) => (omfang === 'fil' ? !SKIFTLAGE.has(s.id) : true))
  const medTomt = omfang === 'fil'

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

  const antalFor = (id: string): number | null | undefined =>
    id === 'tomma-rader'
      ? tommaR
      : id === 'tomma-kolumner'
        ? tommaK
        : antal === null
              ? null
              : antal.get(id)

  /*
   * Ur Minnet: raderna och kolumnerna i den här filen som ligger i Minnet.
   * Gruppen syns bara när något matchar, och oberoende av omfånget: en rad
   * man alltid vill bli av med är inte en fråga om kolumn eller fil.
   */
  const traff = minneslage.value === 'pa' ? minnestraffFor(frame, rev) : null
  const minnesRader = traff ? [...traff.rader.keys()] : []
  const minnesKolumner = traff?.kolumner ?? []
  // Ett kort per radregel: vilka rader den träffar, så man ser vad som påverkas.
  const radposter = useMemo(() => {
    const m = new Map<string, { post: Radminne; rader: number[] }>()
    if (traff)
      for (const [rad, poster] of traff.rader)
        for (const p of poster) {
          const x = m.get(p.id)
          if (x) x.rader.push(rad)
          else m.set(p.id, { post: p, rader: [rad] })
        }
    return [...m.values()]
  }, [traff])
  const radId = (id: string) => `minne-rad:${id}`
  const kolId = (id: string) => `minne-kolumn:${id}`
  const valdaRader = new Set(radposter.filter((x) => !valda.has(`av:${radId(x.post.id)}`)).map((x) => x.post.id))
  const valdaKolumner = new Set(minnesKolumner.filter((c) => !valda.has(`av:${kolId(c.id)}`)).map((c) => c.id))
  const minnesOrdning = traff?.ordning ?? null
  // Verktygsreglerna som går att köra här. Förkryssade som resten av gruppen,
  // utom de som redan kördes automatiskt när filen öppnades: de står kvar
  // avkryssade, ifall man ångrat och vill ha dem igen.
  const minnesVerktyg = traff?.verktyg ?? []
  const redan = redanAutomatiskt(tab)
  const verktygId = (id: string) => `minne-verktyg:${id}`
  const valdaVerktyg = new Set(
    minnesVerktyg
      .filter((v) => (redan.has(v.regel.id) ? valda.has(`pa:${verktygId(v.regel.id)}`) : !valda.has(`av:${verktygId(v.regel.id)}`)))
      .map((v) => v.regel.id),
  )
  // Namnbytena, på samma vis som verktygen: förkryssade om de inte redan gjordes automatiskt.
  const minnesNamnbyten = traff?.namnbyten ?? []
  const bytId = (id: string) => `minne-namnbyte:${id}`
  const valdaNamnbyten = new Set(
    minnesNamnbyten
      .filter((b) => (redan.has(b.regel.id) ? valda.has(`pa:${bytId(b.regel.id)}`) : !valda.has(`av:${bytId(b.regel.id)}`)))
      .map((b) => b.regel.id),
  )
  // De andra öppna filerna: vad Minnet känner igen där, för kortet *Även i …*.
  const andraFiler = useMemo(
    () =>
      traff
        ? tabs.value
            .filter((x) => x.id !== tab.id)
            .map((x) => ({ tab: x, traff: matchaMinne(x.frame) }))
            .filter((x) => x.traff.rader.size > 0 || x.traff.kolumner.length > 0 || x.traff.ordning !== null || x.traff.namnbyten.length > 0)
        : [],
    [traff, tabs.value, rev],
  )
  const urMinnet =
    minnesRader.length > 0 || minnesKolumner.length > 0 || minnesOrdning !== null || andraFiler.length > 0 || minnesVerktyg.length > 0 || minnesNamnbyten.length > 0
  const minneRaderPa = valdaRader.size > 0
  const minneKolumnerPa = valdaKolumner.size > 0
  const minneOrdningPa = valda.has('minne-ordning') && minnesOrdning !== null
  const minneAndraPa = valda.has('minne-andra') && andraFiler.length > 0
  const minneVerktygPa = valdaVerktyg.size > 0
  const minneNamnbytenPa = valdaNamnbyten.size > 0

  const tommaRader = valda.has('tomma-rader')
  const tommaKolumner = valda.has('tomma-kolumner')
  const summa = stadningar.filter((s) => valda.has(s.id)).reduce((n, s) => n + (antal?.get(s.id) ?? 0), 0)
  const attGora =
    stadningar.some((s) => valda.has(s.id) && (antal === null || (antal.get(s.id) ?? 0) > 0)) ||
    (medTomt && ((tommaRader && tommaR > 0) || (tommaKolumner && tommaK > 0))) ||
    minneRaderPa ||
    minneKolumnerPa ||
    minneOrdningPa ||
    minneAndraPa ||
    minneVerktygPa ||
    minneNamnbytenPa

  const stada = () => {
    const delar: string[] = []
    // Ur Minnet först: raderna tas bort innan cellerna städas, så att
    // ingen tid går åt till rader som ändå ska bort.
    const vad: Stadval = {
      rader: valdaRader,
      kolumner: valdaKolumner,
      ordning: valda.has('minne-ordning'),
      verktyg: valdaVerktyg,
      namnbyten: valdaNamnbyten,
    }
    if (traff && (minneRaderPa || minneKolumnerPa || minneOrdningPa || minneVerktygPa || minneNamnbytenPa)) delar.push(...stadaUrMinnet(tab, traff, vad))
    if (minneAndraPa) {
      // I de andra filerna gäller samma regler, men kolumn-id:n är deras egna:
      // där körs allt av sorterna som är valda här.
      const dar: Stadval = { ...vad, rader: valdaRader, kolumner: valdaKolumner.size > 0, namnbyten: valdaNamnbyten.size > 0 }
      let n = 0
      for (const x of andraFiler) if (stadaUrMinnet(x.tab, x.traff, dar).length > 0) n += 1
      if (n > 0) delar.push(tf('ur Minnet även i {0}', filerText(n)))
    }
    for (const s of stadningar) {
      if (!valda.has(s.id)) continue
      const n = stadaKolumner(tab, stadKolumner, s)
      if (n > 0) delar.push(`${t(s.etikett).toLowerCase()}: ${celler(n)}`)
    }
    if (medTomt && tommaRader) {
      const n = taBortTommaRader(tab)
      if (n > 0) delar.push(tf('{0} tomma rader bort', formatCount(n)))
    }
    if (medTomt && tommaKolumner) {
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

  // Exemplen: vad som faktiskt händer med de ikryssade, före → efter.
  const exempel = useMemo(
    () =>
      stadningar
        .filter((s) => valda.has(s.id) && (antal?.get(s.id) ?? 1) > 0)
        .map((s) => ({ s, rader: exempelStadning(stadKolumner, s, EXEMPELTAK) }))
        .filter((x) => x.rader.length > 0),
    [frame, rev, omfang, aktivKolumn?.id, valda],
  )

  const kort = (id: string, namn: string, text: string) => {
    const n = antalFor(id)
    const rent = n === 0
    // Ett rent kort går inte att kryssa i: det skulle ändå inte göra något.
    const pa = valda.has(id) && !rent
    const tecken = STADTECKEN[id] ?? { tecken: '?' }
    return (
      <button
        key={id}
        class={`stadkort${pa ? ' stadkort--pa' : ''}${rent ? ' stadkort--rent' : ''}`}
        role="checkbox"
        aria-checked={pa}
        aria-disabled={rent}
        disabled={rent}
        onClick={() => vaxla(id)}
      >
        <Teckenikon tecken={tecken.tecken} textstorlek={tecken.storlek} fylld={pa} />
        <span class="stadkort__text">
          <b>{namn}</b>
          <span>{text}</span>
        </span>
        <span class={`stadkort__antal${rent ? ' stadkort__antal--rent' : ''}`}>
          {n === null ? '' : n === undefined ? '' : rent ? t('rent') : id === 'minne-ordning' ? '' : id.startsWith('tomma-') || id.startsWith('minne-') ? formatCount(n) : celler(n)}
        </span>
      </button>
    )
  }

  const kortFor = (id: string) => {
    const s = STADNINGAR.find((x) => x.id === id)
    if (s) return kort(id, t(s.etikett), t(s.beskrivning))
    if (id === 'tomma-rader') return kort(id, t('Ta bort helt tomma rader'), t('Rader där varje cell är tom.'))
    return kort(id, t('Ta bort helt tomma kolumner'), t('Kolumner utan ett enda värde.'))
  }

  const grupper = STADGRUPPER.filter((g) =>
    g.rubrik === 'Skiftläge' ? omfang === 'kolumn' : g.rubrik === 'Tomt' ? medTomt : true,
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
            : summa === 0
              ? t('Går att ångra.')
              : tf('{0} ändras. Går att ångra.', celler(summa))
      }
      onStang={onStang}
      fot={{ primar: { etikett: t('Städa'), kan: attGora, kor: stada } }}
    >
      {urMinnet && (
        <div class="stadgrupp stadgrupp--minne stadgrupp--forst">
          <div class="stadgrupp__rubrik">
            {t('Ur Minnet')}
            <button class="lank stadgrupp__lank" onClick={onVisaMinnet}>
              {t('Visa Minnet')}
            </button>
          </div>
          {radposter.map(({ post, rader }) => {
            const pa = valdaRader.has(post.id)
            const nr = rader.slice(0, 6).map((r) => formatCount(frame.sourceRow[r] ?? r + 1))
            return (
              <button key={post.id} class={`stadkort${pa ? ' stadkort--pa' : ''}`} role="checkbox" aria-checked={pa} onClick={() => vaxla(`av:${radId(post.id)}`)}>
                <Teckenikon tecken="≡" textstorlek={14} fylld={pa} />
                <span class="stadkort__text">
                  <b>{post.varden.map((v) => `${v.namn} = ${v.varde}`).join(post.alla ? ` ${t('och')} ` : ` ${t('eller')} `)}</b>
                  <span>{tf('Rad {0}', nr.join(', ') + (rader.length > nr.length ? ' …' : ''))}</span>
                </span>
                <span class="stadkort__antal">{formatCount(rader.length)}</span>
              </button>
            )
          })}
          {minnesKolumner.map((c) => {
            const pa = valdaKolumner.has(c.id)
            return (
              <button key={c.id} class={`stadkort${pa ? ' stadkort--pa' : ''}`} role="checkbox" aria-checked={pa} onClick={() => vaxla(`av:${kolId(c.id)}`)}>
                <Teckenikon tecken="|||" textstorlek={11} fylld={pa} />
                <span class="stadkort__text">
                  <b>{tf('Kolumnen {0} ska bort', c.name)}</b>
                  <span>{tf('{0} ifyllda av {1}', formatCount(innehallsprofil(c).ifyllda), formatCount(frame.rowCount))}</span>
                </span>
              </button>
            )
          })}
          {minnesOrdning !== null && kort('minne-ordning', t('Ordna kolumnerna'), traff!.ordningstext.join(' · '))}
          {minnesVerktyg.map((v) => {
            const pa = valdaVerktyg.has(v.regel.id)
            const nyckel = `${redan.has(v.regel.id) ? 'pa' : 'av'}:${verktygId(v.regel.id)}`
            return (
              <button
                key={v.regel.id}
                class={`stadkort${pa ? ' stadkort--pa' : ''}`}
                role="checkbox"
                aria-checked={pa}
                onClick={() => vaxla(nyckel)}
              >
                <Teckenikon tecken="✦" textstorlek={13} fylld={pa} />
                <span class="stadkort__text">
                  <b>{beskrivSteg(v.steg)}</b>
                  <span>
                    {redan.has(v.regel.id)
                      ? t('Gjordes automatiskt när filen öppnades.')
                      : v.regel.lage === 'auto'
                        ? t('Körs automatiskt när filen öppnas.')
                        : t('Verktyg ur Minnet.')}
                  </span>
                </span>
              </button>
            )
          })}
          {minnesNamnbyten.map((b) => {
            const pa = valdaNamnbyten.has(b.regel.id)
            const nyckel = `${redan.has(b.regel.id) ? 'pa' : 'av'}:${bytId(b.regel.id)}`
            return (
              <button
                key={b.regel.id}
                class={`stadkort${pa ? ' stadkort--pa' : ''}`}
                role="checkbox"
                aria-checked={pa}
                onClick={() => vaxla(nyckel)}
              >
                <Teckenikon tecken="Aa" textstorlek={11} fylld={pa} />
                <span class="stadkort__text">
                  <b>{tf('{0} ska heta {1}', b.kolumn.name, b.regel.till)}</b>
                  <span>
                    {redan.has(b.regel.id)
                      ? t('Gjordes automatiskt när filen öppnades.')
                      : b.regel.lage === 'auto'
                        ? t('Byts automatiskt när filen öppnas.')
                        : t('Namnbyte ur Minnet.')}
                  </span>
                </span>
              </button>
            )
          })}
          {andraFiler.length > 0 &&
            kort(
              'minne-andra',
              tf('Även i {0} till', filerText(andraFiler.length)),
              andraFiler
                .map((x) => {
                  const d: string[] = []
                  if (x.traff.rader.size > 0) d.push(raderText(x.traff.rader.size))
                  if (x.traff.kolumner.length > 0) d.push(kolumnerText(x.traff.kolumner.length))
                  if (x.traff.ordning) d.push(t('ordning'))
                  if (x.traff.verktyg.length > 0) d.push(t('verktyg'))
                  if (x.traff.namnbyten.length > 0) d.push(t('namnbyte'))
                  return `${x.tab.frame.name}: ${d.join(', ')}`
                })
                .join(' · '),
            )}
        </div>
      )}
      <Val
        etikett={t('Vad som städas')}
        varden={[
          { varde: 'fil', etikett: t('Hela filen') },
          {
            varde: 'kolumn',
            etikett: aktivKolumn ? tf('Kolumnen {0}', aktivKolumn.name) : t('Kolumnen'),
            inaktiv: aktivKolumn ? undefined : t('Klicka i en kolumn först.'),
          },
        ]}
        valt={omfang}
        onValj={setOmfang}
      />
      {omfang === 'fil' && (
        <p class="stad__not">{t('Skiftläge (VERSALER, gemener, Stor Första Bokstav) finns när du städar en kolumn.')}</p>
      )}
      {grupper.map((g) => (
        <div class="stadgrupp" key={g.rubrik}>
          <div class="stadgrupp__rubrik">{t(g.rubrik)}</div>
          {g.ider.map(kortFor)}
        </div>
      ))}
      {exempel.length > 0 && (
        <div class="stadgrupp stadgrupp--exempel">
          <div class="stadgrupp__rubrik">{t('Så här blir det')}</div>
          {exempel.map(({ s, rader }) => (
            <div class="stadex" key={s.id}>
              <div class="stadex__namn">{t(s.etikett)}</div>
              {rader.map((r, i) => (
                <div class="stadex__rad" key={i}>
                  <code class="stadex__fore">{synligt(r.fore)}</code>
                  <span class="stadex__pil" aria-hidden="true">→</span>
                  <code class="stadex__efter">{synligt(r.efter)}</code>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <p class="verktyg__sammanfattning">
        {t('Siffran är hur många celler som skulle ändras. ␣ står för mellanslag i exemplen.')}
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
/** Kortet *Slå ihop kolumner* är mallverktyget öppnat på markeringens kolumner. */
const SLA_IHOP_KOLUMNER = 'slaihop-kolumner'

const GRUPPER: { rubrik: string; verktyg: (Verktygsnamn | typeof SLA_IHOP_KOLUMNER)[] }[] = [
  { rubrik: 'Skriv om värdena', verktyg: ['datum', 'tal', 'telefon'] },
  { rubrik: 'Dela upp och slå ihop', verktyg: ['dela', 'tillrader', 'slaihop-kolumner'] },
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
  /*
   * Slå ihop kolumner: mallverktyget med markeringens kolumner, eller den
   * aktiva om bara en är markerad (då får man lägga till den andra i panelen).
   */
  const markeradeKolumner = () => {
    const nu = nuLage()
    if (!nu?.sel) return [kolumn.id]
    const r = rect(nu.sel)
    const ider = nu.kolumner.slice(r.k1, r.k2 + 1).map((c) => c.id)
    return ider.length >= 2 ? ider : [kolumn.id]
  }
  const antalMarkerade = (() => {
    const nu = nuLage()
    if (!nu?.sel) return 1
    const r = rect(nu.sel)
    return r.k2 - r.k1 + 1
  })()
  const slaIhopKort = (
    <button key={SLA_IHOP_KOLUMNER} class="kolverktyg__kort" onClick={() => oppnaVerktyg('slaihop', markeradeKolumner())}>
      <Verktygsikon namn="slaihop-kolumner" />
      <span class="kolverktyg__text">
        <b>{t('Slå ihop kolumner')}</b>
        <span>
          {antalMarkerade >= 2
            ? tf('Sätt ihop de {0} markerade kolumnerna till en, med valfritt tecken emellan.', formatCount(antalMarkerade))
            : t('Markera två eller fler kolumner, eller lägg till dem i panelen. Valfritt tecken emellan.')}
        </span>
      </span>
    </button>
  )
  // Grupperna håller ihop det som liknar varandra, som de två Dela-verktygen.
  const grupper = GRUPPER.map((g) => ({
    ...g,
    verktyg: g.verktyg.filter((n) => n === SLA_IHOP_KOLUMNER || !passande.has(n as Verktygsnamn)),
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
            if (n === SLA_IHOP_KOLUMNER) return slaIhopKort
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

/** Verktygen som tar flera kolumner på en gång, i den ordning korten står. */
const FLERA: Verktygsnamn[] = ['datum', 'tal', 'telefon', 'ersatt']

/**
 * Panelen när två eller fler kolumner är markerade: det man kan göra med
 * dem tillsammans. Slå ihop och Ta bort överst, sedan de verktyg som tar
 * flera kolumner. Tim (2026-12-27) ville slippa veta att rubriken är
 * klickbar och kunna markera flera kolumner och få valen direkt.
 */
export function Flerkolumnverktyg({
  kolumner,
  oppnaVerktyg,
  vaxlaDold,
  onStang,
}: Pick<Handlingar, 'oppnaVerktyg' | 'vaxlaDold'> & { kolumner: Column[]; onStang: () => void }) {
  const ider = kolumner.map((c) => c.id)
  const namn = kolumner.map((c) => c.name).join(', ')
  const kort = (nyckel: string, ikon: ComponentChildren, etikett: string, skal: string, kor: () => void, fara = false) => (
    <button key={nyckel} class={`kolverktyg__kort${fara ? ' kolverktyg__kort--fara' : ''}`} onClick={kor}>
      {ikon}
      <span class="kolverktyg__text">
        <b>{etikett}</b>
        <span>{skal}</span>
      </span>
    </button>
  )
  const taBort = () => {
    const nu = nuLage()
    if (!nu) return
    const n = taBortKolumner(nu.tab, ider, tf('Tog bort {0}', kolumnerText(ider.length)))
    onStang()
    notify(tf('{0} togs bort.', kolumnerText(n)), { atgard: { etikett: t('Ångra'), kor: () => undo(nu.tab) } })
  }
  const dolj = () => {
    for (const id of ider) vaxlaDold(id)
    onStang()
  }
  return (
    <Verktygsyta
      yta="panel"
      titel={tf('{0} markerade', kolumnerText(kolumner.length))}
      underrubrik={namn}
      onStang={onStang}
      fot={{}}
    >
      <div class="kolverktyg kolverktyg--passar">
        <div class="kolverktyg__rubrik">{t('Med alla på en gång')}</div>
        {kort(
          'slaihop',
          <Verktygsikon namn="slaihop-kolumner" />,
          t('Slå ihop kolumner'),
          tf('Sätt ihop de {0} markerade kolumnerna till en, med valfritt tecken emellan.', formatCount(kolumner.length)),
          () => oppnaVerktyg('slaihop', ider),
        )}
        {kort('dolj', <Teckenikon tecken="◌" />, t('Dölj kolumnerna'), t('De finns kvar och går att visa igen i Översikt.'), dolj)}
        {kort('tabort', <Teckenikon tecken="✕" />, t('Ta bort kolumnerna'), t('Alla markerade kolumner tas bort. Går att ångra.'), taBort, true)}
      </div>
      <div class="kolverktyg">
        <div class="kolverktyg__rubrik">{t('Skriv om värdena i alla')}</div>
        {FLERA.map((n) => {
          const v = VERKTYG.find((x) => x.namn === n)!
          return kort(n, <Verktygsikon namn={n} />, t(v.etikett).replace(/…$/, ''), t(BESKRIVNING[n]), () => oppnaVerktyg(n, ider))
        })}
      </div>
      <p class="hub__smatt">{t('Klicka på en rubrik för en kolumn i taget. Skift-klick på en rubrik till utökar markeringen.')}</p>
    </Verktygsyta>
  )
}

export { VERKTYG, kolumnerText, raderText }
