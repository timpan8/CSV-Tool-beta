import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Notis, Val } from './parts.js'
import { Filval } from './Filval.jsx'
import { Resultatval } from './Resultatval.jsx'
import { Forhandsgranskning } from './Forhandsgranskning.jsx'
import type { Column, ColumnId, Frame } from '../core/types.js'
import { findColumn, visibleColumns } from '../core/frame/frame.js'
import type { Forhandsval, Matchningstyp, Parforslag, Planpost } from '../core/ops/match.js'
import {
  FLERTRAFF,
  MATCHNINGSTYPER,
  NYCKELAVSKILJARE,
  OMFATTNING,
  byggNycklar,
  byggPlan,
  cellText,
  foreslaPar,
  forhandsurval,
  kraverTvaHoger,
  matcha,
  slaIhop,
  type Flertraff,
  type Omfattning,
  type Matchning,
  type Matchningspar,
  type Sammanslagning,
} from '../core/ops/match.js'
import { getCell } from '../core/frame/column.js'
import { formatCount } from '../core/locale/sv.js'
import { slaIhopForval, stangSlaIhop } from '../state/slaihop.js'
import { rader as raderText, t, tf, tj } from './sprak.js'

/**
 * Slå ihop två filer.
 *
 * Vyn är byggd kring en enda insikt: **de nio besluten går inte att fatta på
 * siffror.** Att åtta av sexton rader hittar en träff säger ingenting om
 * huruvida det är rätt åtta. Därför visar vyn fyra saker samtidigt — de två
 * källfilerna, hur raderna faktiskt paras ihop, och hur resultatet blir — och
 * räknar om allihop medan man ställer in.
 *
 * Ingenting av det är nya beräkningar. Träffarna har alltid legat färdiga i
 * `matchning.par`, och `slaIhop` har alltid kunnat bygga ramen. Det som
 * saknades var att visa dem.
 *
 * **Förhandsvisningarna kör de skarpa funktionerna på ett kapat urval**, inte
 * egna approximationer — samma val som kombineringen och sammanfattningen
 * gör. En förhandsvisning som räknats på ett annat sätt än knappen är förr
 * eller senare oense med den, och då är den värre än ingen.
 */

/** Så många rader varje källfilsruta visar. */
const FILPROVSRADER = 6

/** Så många resultatrader förhandsvisningen bygger. */
const FORHANDSRADER = 12

export function SlaIhop(props: {
  flikar: { id: string; frame: Frame }[]
  /** Fliken man stod i när vyn öppnades, som förval för vänstersidan. */
  aktivId: string | null
  onFiler: (files: File[]) => void
  onExempelpar: () => void
  /** `mal` är fliken resultatet ska skrivas in i, eller null för en ny flik. */
  onSlaIhop: (frame: Frame, text: string, mal: string | null) => void
  onVerkstad: (
    vansterTabId: string,
    hogerTabId: string,
    par: Matchningspar[],
    val: Sammanslagning,
  ) => void
}) {
  const flikar = props.flikar
  /*
   * Fillistan kan ha pekat ut de två filerna redan. Förvalet läses en gång,
   * när vyn monteras, och nollställs så att nästa öppning inte ärver det.
   */
  const [forval] = useState(() => {
    const f = slaIhopForval.peek()
    slaIhopForval.value = null
    return f
  })
  const [vansterId, setVansterId] = useState(
    () => forval?.vanster ?? props.aktivId ?? flikar[0]?.id ?? '',
  )
  const [hogerId, setHogerId] = useState(
    () =>
      forval?.hoger ??
      flikar.find((t) => t.id !== (forval?.vanster ?? props.aktivId ?? flikar[0]?.id))?.id ??
      '',
  )
  /** Vilket av de tre stegen som visas. Se kommentaren vid renderingen. */
  const [steg, setSteg] = useState<1 | 2 | 3>(1)

  const vanster = flikar.find((t) => t.id === vansterId)?.frame ?? null
  const hoger = flikar.find((t) => t.id === hogerId)?.frame ?? null

  const [par, setPar] = useState<Matchningspar[]>([])
  const [flertraff, setFlertraff] = useState<Flertraff>('forsta')
  const [omfattning, setOmfattning] = useState<Omfattning>('stomme')
  const [prefix, setPrefix] = useState('')
  /*
   * Prefixet fördröjs innan förhandsvisningen byggs om.
   *
   * `slaIhop` kopierar varje kolumns *ordbok* — `dict.slice()` och
   * `new Map(dictIndex)` i `kopieraColumn` — och den kostnaden följer antalet
   * unika värden, inte antalet rader. Ett kapat bygge är alltså inte gratis:
   * uppmätt till 160 ms på två filer med 100 000 respektive 80 000 rader. Ett
   * bygge per tangenttryck gör fältet ryckigt precis när man skriver i det.
   *
   * Samma 120 ms som sökrutan använder (`SearchBar.tsx`), och av samma skäl.
   */
  const [prefixdrojt, setPrefixdrojt] = useState('')
  const [valdaKolumner, setValdaKolumner] = useState<ColumnId[] | null>(null)
  /** Resultatet som ny fil (förval) eller in i stommen. */
  const [nyFil, setNyFil] = useState(true)
  /** Förhandsgranskningen: hela resultatet att titta på, utan att något sparas. */
  const [granskar, setGranskar] = useState(false)
  // Sant tills användaren rört paren själv; då slutar förslaget skriva över.
  const [egnaPar, setEgnaPar] = useState(false)
  /**
   * Dataprovet längst ned i steg 1: båda filerna sida vid sida. Öppet från
   * start när fönstret är högt nog att rymma det utan att paren trängs
   * undan; på en lägre skärm fälls det upp med ett klick.
   */
  const [provOppet, setProvOppet] = useState(() => typeof window !== 'undefined' && window.innerHeight >= 820)
  const [over, setOver] = useState(false)

  useEffect(() => {
    if (prefix === prefixdrojt) return
    const timer = setTimeout(() => setPrefixdrojt(prefix), 120)
    return () => clearTimeout(timer)
  }, [prefix])


  /*
   * Håller de två valen på flikar som faktiskt finns.
   *
   * Man kan stänga en flik medan vyn är öppen, och man kan öppna den andra
   * filen härifrån. Utan det här skulle vyn i det ena fallet peka på
   * ingenting, och i det andra fortsätta säga att det bara finns en fil.
   */
  const fliksignatur = flikar.map((t) => t.id).join(',')
  useEffect(() => {
    const nyVanster = flikar.some((t) => t.id === vansterId) ? vansterId : (flikar[0]?.id ?? '')
    const nyHoger =
      !flikar.some((t) => t.id === hogerId) || hogerId === nyVanster
        ? (flikar.find((t) => t.id !== nyVanster)?.id ?? '')
        : hogerId
    if (nyVanster === vansterId && nyHoger === hogerId) return
    setVansterId(nyVanster)
    setHogerId(nyHoger)
    // Ett filbyte är ett filbyte, oavsett om det kom ur en select eller en
    // stängd flik: handgjorda par och kolumnval hör till de gamla filerna
    // och skulle annars tyst styra matchningen mot fel kolumner — precis som
    // `onValj` och `byt` nollställer de här.
    setEgnaPar(false)
    setValdaKolumner(null)
  }, [fliksignatur])

  const forslag = useMemo(
    () =>
      vanster && hoger
        ? foreslaPar(vanster, hoger)
        : ({ par: [], skal: 'inget', betyg: null, alla: [] } as Parforslag),
    [vanster, hoger],
  )
  const foreslagna = forslag.par
  const aktivaPar = egnaPar ? par : foreslagna

  /**
   * Par som väntar på sin andra högerkolumn.
   *
   * De körs inte, och det sägs rakt ut. En matchning som tyst ger noll
   * träffar ser ut som att filerna inte hör ihop.
   */
  const ofardigaPar = aktivaPar.filter(
    (p) => kraverTvaHoger(p.typ) && p.hogerColId2 === undefined,
  ).length

  const matchning = useMemo(
    () =>
      vanster && hoger && aktivaPar.length > 0 && ofardigaPar === 0
        ? matcha(vanster, hoger, aktivaPar)
        : null,
    [vanster, hoger, aktivaPar, ofardigaPar],
  )

  const vansterKolumner = vanster ? visibleColumns(vanster) : []
  const hogerKolumner = hoger ? visibleColumns(hoger) : []
  const nyckelkolumner = new Set(aktivaPar.map((p) => p.hogerColId))
  /*
   * Nyckelkolumnen är avkryssad som förval, eftersom den vore en dubblett av
   * vänsterns. Men när högerraderna följer med är den tvärtom det enda som
   * identifierar dem: deras vänsterkolumner är tomma, så utan högerns nyckel
   * blir raden omöjlig att känna igen. Då kryssas den i, och panelen säger
   * varför — den ska inte bara dyka upp.
   */
  const tarMedHoger = omfattning === 'bada'
  const valdaUtanNyckel =
    valdaKolumner ?? hogerKolumner.filter((c) => !nyckelkolumner.has(c.id)).map((c) => c.id)
  const valda = tarMedHoger
    ? hogerKolumner.filter((c) => nyckelkolumner.has(c.id) || valdaUtanNyckel.includes(c.id))
        .map((c) => c.id)
    : valdaUtanNyckel

  const sammanslagning: Sammanslagning = { hogerKolumner: valda, flertraff, prefix, omfattning }

  /** Högerraderna som följer med, eller undefined när bara stommen gäller. */
  const hogerRester = tarMedHoger ? (matchning?.hogerUtan ?? []) : undefined

  /* ---------- De fyra rutorna ---------- */

  // Nycklarna per rad, för att kunna visa den normaliserade formen under
  // värdet. `byggNycklar` räknar per unikt värde, inte per rad.
  const nyckelsignatur = JSON.stringify(aktivaPar)
  const hogerNycklar = useMemo(
    () => (hoger && aktivaPar.length > 0 ? byggNycklar(hoger, aktivaPar, 'hoger') : null),
    [hoger, nyckelsignatur],
  )

  /*
   * Urvalet till förhandsvisningen. Resterna går före: alla rader som bara
   * finns i den andra filen, och alla stommens rader utan partner, ska
   * synas när de får plats — ett prov som visar en av tre sådana rader
   * ser ut som om bara en kom med. De matchade raderna fyller resten.
   */
  const urval = useMemo(() => {
    if (!matchning) return { vanster: [], hoger: [] }
    const rester = (hogerRester?.length ?? 0) + matchning.vansterUtan.length
    if (rester === 0) return forhandsurval(matchning, FORHANDSRADER, hogerRester)
    // Minst fyra matchade rader för sammanhanget, resten till resterna.
    const tillRester = Math.min(rester, Math.max(FORHANDSRADER - 4, 0))
    const hogerAntal = Math.min(hogerRester?.length ?? 0, tillRester)
    const utanAntal = Math.min(matchning.vansterUtan.length, tillRester - hogerAntal)
    const bas = forhandsurval(
      { ...matchning, vansterUtan: [] },
      FORHANDSRADER - hogerAntal - utanAntal,
    )
    const vanster = [...bas.vanster, ...matchning.vansterUtan.slice(0, utanAntal)].sort((a, b) => a - b)
    return { vanster, hoger: (hogerRester ?? []).slice(0, hogerAntal) }
  }, [matchning, tarMedHoger])

  /*
   * Resultatet räknas med den skarpa `slaIhop` på ett kapat urval.
   *
   * `prefix` ingår med flit inte i matchningsmemot ovan — det skrivs per
   * tangenttryck — men det ingår här, eftersom rubrikerna är just vad rutan
   * ska visa. Kostnaden är `FORHANDSRADER` rader, inte filen.
   */
  /** Planen bakom förhandsvisningen, så rutan vet vilka rader som blev utan partner. */
  const forhandsplan = useMemo(
    () =>
      matchning && vanster
        ? byggPlan(matchning, flertraff, vanster.rowCount, urval.vanster, urval.hoger)
        : [],
    [matchning, flertraff, vanster, urval],
  )

  const forhand = useMemo(() => {
    if (!vanster || !hoger || !matchning) return null
    if (urval.vanster.length === 0 && urval.hoger.length === 0) return null
    return slaIhop(
      vanster,
      hoger,
      matchning,
      { ...sammanslagning, prefix: prefixdrojt },
      urval.vanster,
      urval.hoger,
    ).frame
  }, [vanster, hoger, matchning, urval, valda.join(','), flertraff, prefixdrojt])

  /* ---------- Handtag ---------- */

  const andraPar = (i: number, delta: Partial<Matchningspar>) => {
    const nya = aktivaPar.map((p) => ({ ...p }))
    nya[i] = { ...nya[i]!, ...delta }
    setEgnaPar(true)
    setPar(nya)
  }

  /**
   * Lägger till ett kolumnpar.
   *
   * Det bäst betygsatta paret som inte redan står i listan, inte första
   * kolumnen i vardera filen. Den gamla förvalet gav nästan alltid ett par
   * som matchar noll rader — och ett förslag som matchar noll är inget
   * förslag. Finns inget betygsatt par kvar (ingenting matchar, eller
   * provningen slog i taket) faller den tillbaka på de första kolumnerna, för
   * då är en rad att ställa in på bättre än ingen rad alls.
   */
  const laggPar = () => {
    const tagna = new Set(aktivaPar.map((p) => `${p.vansterColId}\u0000${p.hogerColId}`))
    const nasta = forslag.alla.find(
      (b) => !tagna.has(`${b.par.vansterColId}\u0000${b.par.hogerColId}`),
    )
    const reserv = (): Matchningspar | null => {
      const v = vansterKolumner[0]
      const h = hogerKolumner[0]
      return v && h ? { vansterColId: v.id, hogerColId: h.id, typ: 'oberoende' } : null
    }
    const nytt = nasta ? { ...nasta.par } : reserv()
    if (!nytt) return
    setEgnaPar(true)
    setPar([...aktivaPar.map((p) => ({ ...p })), nytt])
  }

  const taBortPar = (i: number) => {
    setEgnaPar(true)
    setPar(aktivaPar.filter((_, j) => j !== i).map((p) => ({ ...p })))
  }

  /** Byter håll. Stommen blir den andra filen, och allt val nollställs. */
  const byt = () => {
    setVansterId(hogerId)
    setHogerId(vansterId)
    setEgnaPar(false)
    setValdaKolumner(null)
  }

  const kor = () => {
    if (!vanster || !hoger || !matchning) return
    const { frame, fyllda } = slaIhop(
      vanster,
      hoger,
      matchning,
      sammanslagning,
      undefined,
      hogerRester,
    )
    stangSlaIhop()
    const extra =
      hogerRester && hogerRester.length > 0
        ? ` ${tf('{0} kom med bara från {1}.', raderText(hogerRester.length), hoger.name)}`
        : ''
    props.onSlaIhop(
      frame,
      `${vanster.name} + ${hoger.name} — ${formatCount(fyllda)} av ${raderText(frame.rowCount)} fick värden.${extra}`,
      nyFil ? null : vansterId,
    )
  }

  /** Ramen till förhandsgranskningen, byggd av samma funktion som knappen. */
  const granskram = useMemo(
    () => (granskar && vanster && hoger && matchning ? slaIhop(vanster, hoger, matchning, sammanslagning, undefined, hogerRester).frame : null),
    [granskar, vanster, hoger, matchning, sammanslagning, hogerRester],
  )

  const tillVerkstaden = () => {
    if (!vanster || !hoger) return
    props.onVerkstad(
      vansterId,
      hogerId,
      aktivaPar.map((p) => ({ ...p })),
      { ...sammanslagning, hogerKolumner: [...valda] },
    )
  }

  const rester = matchning ? matchning.vansterUtan.length + matchning.hogerUtan.length : 0
  /*
   * Hur många rader resultatet får, räknat utan att bygga ramen.
   *
   * Talet är hela poängen med valet: det ska gå att se vad man får innan man
   * trycker, inte upptäcka det i statusraden efteråt. Samma formel som
   * `Resultatet`-rutan använder, så att de två aldrig kan säga olika saker.
   */
  const resultatrader =
    matchning && vanster
      ? (flertraff === 'duplicera'
          ? matchning.par.length + matchning.vansterUtan.length
          : vanster.rowCount) + (hogerRester?.length ?? 0)
      : 0
  const traffprocent =
    matchning && vanster && vanster.rowCount > 0
      ? Math.round((matchning.vansterMatchade / vanster.rowCount) * 100)
      : 0

  /* ---------- Tomt läge ---------- */

  if (flikar.length < 2) {
    return (
      <div class="slaihop slaihop--tomt">
        <div class="slaihop__topp">
          <div>
            <h2>{t('Slå ihop filer')}</h2>
            <span class="slaihop__underrubrik">
              {t('Rader som hör ihop läggs sida vid sida, matchat på en nyckel.')}
            </span>
          </div>
        </div>
        <div class="slaihop__tomtkropp">
          {/*
            Det gamla tomma läget var en ruta med texten "öppna den andra
            filen först" och `Stäng` som enda knapp — man skickades ut ur
            verktyget för att göra något man lika gärna kunde göra här.
          */}
          <div
            class={`tomt__zon${over ? ' tomt__zon--over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              // Både förhindrad och stoppad: App:s fönsterlyssnare öppnar
              // annars samma fil en gång till, som en andra flik.
              e.preventDefault()
              e.stopPropagation()
              setOver(false)
              const filer = Array.from(e.dataTransfer?.files ?? [])
              if (filer.length > 0) props.onFiler(filer)
            }}
          >
            <p class="tomt__rubrik">
              {t(
                flikar.length === 1
                  ? 'Öppna filen du vill slå ihop med'
                  : 'Öppna de två filer du vill slå ihop',
              )}
            </p>
            <p class="tomt__underrubrik">
              {flikar.length === 1
                ? tf(
                    '{0} är redan öppen. Släpp den andra här, eller välj den nedan — den blir en egen flik.',
                    flikar[0]!.frame.name,
                  )
                : t('Släpp dem här, eller välj dem nedan. Varje fil blir en egen flik.')}
            </p>
            <Filknappar onFiler={props.onFiler} onExempelpar={props.onExempelpar} visaExempel />
          </div>
        </div>
        <div class="slaihop__fot">
          <span class="slaihop__fot__text">
            {t('Filerna blir egna flikar och rörs inte av det här.')}
          </span>
          <button class="knapp" onClick={stangSlaIhop}>
            {t('Avbryt')}
          </button>
        </div>
      </div>
    )
  }

  /*
   * Namnet på en rad, för rutorna överst.
   *
   * Siffran "1 saknas" säger inte vem. Namnkolumnen är den som svarar på det,
   * och finns ingen får radtexten med nyckeln duga.
   */
  const namnPa = (frame: Frame, nycklar: readonly ColumnId[], rad: number): string => {
    const namnkol = visibleColumns(frame).find((c) => /namn|name/i.test(c.name) && !/user|sam|konto|account/i.test(c.name))
    const v = namnkol ? cellText(frame, namnkol.id, rad) : ''
    return v !== '' ? v : radtext(frame, nycklar, rad)
  }
  const vansterNycklar_ = aktivaPar.map((p) => p.vansterColId)
  const hogerNycklar_ = aktivaPar.map((p) => p.hogerColId)
  const forstaSaknad =
    matchning && vanster && matchning.vansterUtan.length > 0
      ? namnPa(vanster, vansterNycklar_, matchning.vansterUtan[0]!)
      : null
  const forstaBaraHoger =
    matchning && hoger && matchning.hogerUtan.length > 0
      ? namnPa(hoger, hogerNycklar_, matchning.hogerUtan[0]!)
      : null
  const regeltext = aktivaPar
    .map((p) =>
      vanster && hoger
        ? `${findColumn(vanster, p.vansterColId)?.name ?? '?'} = ${findColumn(hoger, p.hogerColId)?.name ?? '?'}`
        : '',
    )
    .join(', ')

  const STEG: { nr: 1 | 2 | 3; etikett: string }[] = [
    { nr: 1, etikett: t('Vilka rader hör ihop') },
    { nr: 2, etikett: t('Vad ska hämtas') },
    { nr: 3, etikett: t('Resultat') },
  ]
  const kanGaVidare = matchning !== null && matchning.vansterMatchade > 0
  /** De andra paren som provades, ett per kolumnpar (den bästa jämförelsen), utan de aktiva. */
  const provadePar = forslag.alla
    .filter((b) => !aktivaPar.some((p) => p.vansterColId === b.par.vansterColId && p.hogerColId === b.par.hogerColId))
    .filter(
      (b, i, alla) =>
        alla.findIndex((x) => x.par.vansterColId === b.par.vansterColId && x.par.hogerColId === b.par.hogerColId) === i,
    )
    .slice(0, 4)

  /*
   * Tre steg i stället för en skärm med allt.
   *
   * Siffrorna står överst hela tiden — de är svaret på "blev det rätt?" och
   * ska synas oavsett steg. Under dem visar varje steg bara det som hör till
   * frågan: först regeln och hur raderna paras, sedan vad som hämtas, sist
   * resultatet i full bredd. Stegraden går att klicka, så den som redan vet
   * hoppar direkt till resultatet.
   */
  return (
    <div class="slaihop slaihop--steg">
      <div class="slaihop__topp slaihop__topp--mening">
        <h2>{t('Hämta kolumner')}</h2>
        {/*
          En mening i stället för två rader filknappar: stommen får uppgifter
          ur den andra filen. Pilen byter håll. Fillistan till vänster visar
          redan vilka filer som finns, så den upprepas inte här.
        */}
        <div class="mening">
          <Filval
            flikar={flikar}
            valt={vansterId}
            etikett={t('Stomme')}
            farg={1}
            onValj={(v) => {
              if (v === hogerId) setHogerId(vansterId)
              setVansterId(v)
              setEgnaPar(false)
              setValdaKolumner(null)
            }}
          />
          <span class="mening__ord">{t('får uppgifter ur')}</span>
          <Filval
            flikar={flikar.filter((t) => t.id !== vansterId)}
            valt={hogerId}
            etikett={t('Hämtar ur')}
            farg={2}
            onValj={(v) => {
              setHogerId(v)
              setEgnaPar(false)
              setValdaKolumner(null)
            }}
          />
          <button
            class="knapp knapp--tyst knapp--rund"
            title={t('Byt håll: den andra filen blir stommen.')}
            aria-label={t('Byt håll')}
            onClick={byt}
          >
            ⇄
          </button>
          <Filknappar onFiler={props.onFiler} />
        </div>
      </div>

      <ol class="stegrad" aria-label={t('Steg')}>
        {STEG.map((st, i) => (
          <li
            key={st.nr}
            class={`stegrad__steg${st.nr === steg ? ' stegrad__steg--nu' : st.nr < steg ? ' stegrad__steg--klar' : ''}`}
          >
            {i > 0 && <span class="stegrad__pil" aria-hidden="true">›</span>}
            <button
              class="stegrad__knapp"
              disabled={st.nr !== 1 && !kanGaVidare}
              aria-current={st.nr === steg ? 'step' : undefined}
              onClick={() => setSteg(st.nr)}
            >
              <i>{st.nr}</i>
              {st.etikett}
            </button>
          </li>
        ))}
      </ol>

      {matchning && vanster && hoger && (
        <div class="slaihop__tal">
          <div class="talruta talruta--ok">
            <b>
              {formatCount(matchning.vansterMatchade)} {t('av')} {formatCount(vanster.rowCount)}
            </b>
            <span>
              {tf('rader i {0} hittar sin rad i {1}', vanster.name, hoger.name)}
              {regeltext && <span class="talruta__regel"> · {regeltext}</span>}
            </span>
          </div>
          {/*
            De två rutorna med rester är knappar: det man vill göra med en
            siffra som "4 saknas" är att se vilka och ta hand om dem, och det
            är precis vad verkstaden gör. Förut låg den vägen bara som en
            knapp i foten, och siffran var en återvändsgränd.
          */}
          <Restruta
            antal={matchning.vansterUtan.length}
            varn
            etikett={tf('saknas i {0}', hoger.name)}
            forsta={forstaSaknad}
            onKlick={tillVerkstaden}
          />
          <Restruta
            antal={matchning.hogerUtan.length}
            etikett={tf('finns bara i {0}', hoger.name)}
            forsta={forstaBaraHoger}
            onKlick={tillVerkstaden}
            val={{
              text: t('Ta med dem ändå, som egna rader sist'),
              pa: tarMedHoger,
              onKlick: () => setOmfattning(tarMedHoger ? 'stomme' : 'bada'),
            }}
          />
        </div>
      )}

      <div class="slaihop__kropp">
        {steg === 1 ? (
          <div class="slaihop__tvakort">
            <div class="slaihop__kort">
              <h4>{t('Regel')}</h4>
              <div class="falt">
                <span class="falt__etikett">{t('Rader hör ihop när de stämmer i')}</span>
                {aktivaPar.map((p, i) => (
                  <div class="slaihop__par" key={i}>
                    <div class="regel">
                      {/* Samma färgbrickor som i Lägg ihop rader: stommen i första färgen, källan i andra. */}
                      <span class="parbricka kolkarta__fil-1" title={vanster?.name}>
                        <select
                          class="nivarad__kolumn parbricka__val"
                          aria-label={tf('Vänsterkolumn i par {0}', i + 1)}
                          value={p.vansterColId}
                          onChange={(e) =>
                            andraPar(i, { vansterColId: (e.currentTarget as HTMLSelectElement).value })
                          }
                        >
                          {vansterKolumner.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </span>
                      <span class="parpil" aria-hidden="true">
                        =
                      </span>
                      <span class="parbricka kolkarta__fil-2" title={hoger?.name}>
                        <select
                          class="nivarad__kolumn parbricka__val"
                          aria-label={tf('Högerkolumn i par {0}', i + 1)}
                          value={p.hogerColId}
                          onChange={(e) =>
                            andraPar(i, { hogerColId: (e.currentTarget as HTMLSelectElement).value })
                          }
                        >
                          {hogerKolumner.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </span>
                      {aktivaPar.length > 1 && (
                        <button
                          class="kolrad__oga"
                          aria-label={t('Ta bort kolumnparet')}
                          onClick={() => taBortPar(i)}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    {kraverTvaHoger(p.typ) && (
                      <div class="regel">
                        <span class="slaihop__parnot">{t('och')}</span>
                        <select
                          class="nivarad__kolumn"
                          value={p.hogerColId2 ?? ''}
                          aria-label={t('Andra högerkolumnen')}
                          onChange={(e) =>
                            andraPar(i, {
                              hogerColId2: (e.currentTarget as HTMLSelectElement).value || undefined,
                            })
                          }
                        >
                          <option value="">{t('Välj kolumn…')}</option>
                          {hogerKolumner.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div class="regel regel--jamfors">
                      <span class="slaihop__parnot">{t('jämförs')}</span>
                      <select
                        class="nivarad__kolumn"
                        aria-label={t('Jämförelse')}
                        value={p.typ}
                        onChange={(e) => andraPar(i, { typ: (e.currentTarget as HTMLSelectElement).value as Matchningstyp })}
                      >
                        {MATCHNINGSTYPER.map((m) => (
                          <option key={m.typ} value={m.typ}>
                            {t(m.etikett)}
                          </option>
                        ))}
                      </select>
                      <span class="slaihop__typtext">
                        {t(MATCHNINGSTYPER.find((m) => m.typ === p.typ)?.beskrivning ?? '')}
                      </span>
                    </div>
                  </div>
                ))}
                {aktivaPar.length === 0 && (
                  <p class="verktyg__sammanfattning">
                    {t(
                      forslag.skal === 'ingen-traff'
                        ? 'Inget kolumnpar hittar en enda gemensam rad. Alla kombinationer är provade, med tre jämförelser: vanlig, utan å ä ö och bara siffror.'
                        : 'Inga kolumnpar valda. Lägg till minst ett för att kunna matcha.',
                    )}
                  </p>
                )}
                <p class="verktyg__sammanfattning">
                  {!egnaPar && foreslagna.length > 0
                    ? forslag.skal === 'flest'
                      ? t('Vald åt dig: det par som ger flest träffar.')
                      : forslag.skal === 'namn-for-stort'
                        ? t('Vald åt dig efter kolumnernas namn.')
                        : t('Vald åt dig efter namnen, och det matchar också bäst.')
                    : ''}{' '}
                  <button class="lank" title={t('om samma person ska stämma på två sätt.')} onClick={laggPar}>
                    {t('Lägg till ett par till')}
                  </button>
                </p>
              </div>

              {ofardigaPar > 0 && (
                <Notis ton="varning">
                  {ofardigaPar === 1
                    ? t('Ett kolumnpar saknar sin andra högerkolumn')
                    : tf('{0} kolumnpar saknar sin andra högerkolumn', ofardigaPar)}
                  {t(
                    '. Matchningen kan inte köras förrän den är vald — utan den finns ingen nyckel att jämföra med.',
                  )}
                </Notis>
              )}
              {matchning && matchning.vansterMatchade === 0 && (
                <Notis ton="fara">
                  {tj(
                    '{0} Antingen är det fel kolumnpar, eller så är värdena skrivna på olika sätt i de två filerna — prova en annan jämförelse, eller städa kolumnerna först.',
                    <strong>{t('Inte en enda rad matchar.')}</strong>,
                  )}
                </Notis>
              )}
              {matchning && traffprocent < 20 && matchning.vansterMatchade > 0 && (
                <Notis ton="varning">
                  {tf(
                    'Bara {0} % av raderna matchar. Så låg andel beror oftast på fel kolumnpar eller på att värdena är skrivna på olika sätt — prova en annan jämförelse, eller städa kolumnerna först.',
                    traffprocent,
                  )}
                </Notis>
              )}

              {matchning && matchning.vansterFlera > 0 && (
                <div class="falt">
                  <span class="falt__etikett">
                    {tf('När en rad matchar flera ({0} gör det)', formatCount(matchning.vansterFlera))}
                  </span>
                  <Val
                    varden={FLERTRAFF.map((f) => ({
                      varde: f.varde,
                      etikett: f.etikett,
                      titel: f.beskrivning,
                    }))}
                    valt={flertraff}
                    onValj={setFlertraff}
                  />
                </div>
              )}

              {forslag.alla.length > 1 && vanster && hoger && provadePar.length > 0 && (
                <details class="flerval">
                  <summary>{tf('Andra par som provades ({0})', formatCount(provadePar.length))}</summary>
                  <div class="slaihop__andrapar">
                    {provadePar.map((b, i) => (
                        <button
                          key={i}
                          class="slaihop__annatpar"
                          title={t('Använd det här paret i stället')}
                          onClick={() => {
                            setEgnaPar(true)
                            setPar([{ ...b.par }])
                          }}
                        >
                          <span>
                            {findColumn(vanster, b.par.vansterColId)?.name} = {findColumn(hoger, b.par.hogerColId)?.name}
                            {b.par.typ !== 'oberoende' && (
                              <span class="slaihop__annatpar__tal">
                                {' '}
                                ({t(MATCHNINGSTYPER.find((m) => m.typ === b.par.typ)?.etikett ?? '').toLowerCase()})
                              </span>
                            )}
                          </span>
                          <span class="slaihop__annatpar__tal">{tf('{0} träffar', formatCount(b.traffar))}</span>
                        </button>
                      ))}
                  </div>
                </details>
              )}
            </div>

            <div class="slaihop__kort slaihop__kort--ruta">
              <Paren
                vanster={vanster}
                hoger={hoger}
                matchning={matchning}
                urval={urval}
                aktivaPar={aktivaPar}
              />
            </div>
          </div>
        ) : steg === 2 ? (
          <div class="slaihop__tvakort">
            <div class="slaihop__kort">
              <h4>{hoger ? tf('Hämta från {0}', hoger.name) : t('Hämta')}</h4>
              <div class="falt">
                <span class="falt__etikett">
                  {t('Kolumner att hämta')}
                  <span class="panel__rubrik__antal">
                    {' '}
                    {tf('{0} av {1}', formatCount(valda.length), formatCount(hogerKolumner.length))}
                  </span>
                </span>
                <p class="verktyg__sammanfattning">
                  {t('Ikryssade kolumner läggs till i stommen. Klicka för att välja bort eller lägga till.')}
                </p>
                {tarMedHoger && nyckelkolumner.size > 0 && (
                  <p class="verktyg__sammanfattning">
                    {tf(
                      'Nyckelkolumnen följer med automatiskt — annars går raderna som bara finns i {0} inte att känna igen.',
                      hoger?.name ?? t('den andra filen'),
                    )}
                  </p>
                )}
                <div class="slaihop__chips kolkarta__fil-2">
                  {hogerKolumner.map((c) => {
                    const pa = valda.includes(c.id)
                    // Nyckeln är låst när högerraderna följer med: utan den går
                    // de inte att känna igen. Chippet säger det i stället för att
                    // bara vägra.
                    const last = tarMedHoger && nyckelkolumner.has(c.id)
                    return (
                      <label
                        class={`chip${pa ? ' chip--pa' : ' chip--av'}${last ? ' chip--last' : ''}`}
                        key={c.id}
                        title={
                          last
                            ? t('Nyckelkolumnen följer alltid med när raderna ur båda filerna tas med.')
                            : pa
                              ? t('Följer med. Klicka för att välja bort.')
                              : t('Följer inte med. Klicka för att lägga till.')
                        }
                      >
                        <input
                          type="checkbox"
                          checked={pa}
                          disabled={last}
                          onChange={(e) =>
                            setValdaKolumner(
                              (e.currentTarget as HTMLInputElement).checked
                                ? [...valda, c.id]
                                : valda.filter((x) => x !== c.id),
                            )
                          }
                        />
                        <span class="chip__kryss" aria-hidden="true">
                          {pa ? '✓' : '+'}
                        </span>
                        {c.name}
                        {nyckelkolumner.has(c.id) && <span class="chip__not">{t('nyckel')}</span>}
                      </label>
                    )
                  })}
                </div>
                <div class="faltrad">
                  <button class="lank" onClick={() => setValdaKolumner(hogerKolumner.map((c) => c.id))}>
                    {t('Alla')}
                  </button>
                  <button class="lank" onClick={() => setValdaKolumner([])}>
                    {t('Inga')}
                  </button>
                </div>
              </div>

              <div class="falt">
                <span class="falt__etikett">{t('Vilka rader som kommer med')}</span>
                <Val
                  varden={OMFATTNING.map((o) => ({
                    varde: o.varde,
                    etikett: o.etikett,
                    titel: o.beskrivning,
                  }))}
                  valt={omfattning}
                  onValj={setOmfattning}
                />
                {matchning && hoger && (
                  <p class="verktyg__sammanfattning">
                    {tarMedHoger
                      ? tf(
                          '{0} ur {1} följer med sist, med tomma celler i {2} kolumner.',
                          raderText(matchning.hogerUtan.length),
                          hoger.name,
                          vanster?.name ?? t('stommens'),
                        )
                      : tf(
                          '{0} ur {1} hittar ingen rad i stommen och kommer inte med.',
                          raderText(matchning.hogerUtan.length),
                          hoger.name,
                        )}
                  </p>
                )}
              </div>

              <details class="flerval">
                <summary>{t('Fler val')}</summary>
                <div class="falt">
                  <span class="falt__etikett">{t('Namnprefix på de hämtade kolumnerna')}</span>
                  <input
                    value={prefix}
                    placeholder={hoger ? tf('t.ex. {0} – ', hoger.name) : ''}
                    onInput={(e) => setPrefix((e.currentTarget as HTMLInputElement).value)}
                  />
                  <p class="verktyg__sammanfattning">
                    {t('Valfritt. Bra när båda filerna har en kolumn med samma namn.')}
                  </p>
                </div>
              </details>
            </div>

            <div class="slaihop__kort slaihop__kort--ruta">
              {hoger && (
                <Filprov frame={hoger} nycklar={hogerNycklar} nyckelkolumner={hogerNycklar_} />
              )}
            </div>
          </div>
        ) : (
          <div class="slaihop__kort slaihop__kort--ruta slaihop__kort--resultat">
            <Resultatet
              forhand={forhand}
              plan={forhandsplan}
              matchning={matchning}
              vansterRader={vanster?.rowCount ?? 0}
              vansterKolumner={vanster?.columns.length ?? 0}
              flertraff={flertraff}
              hogerRader={hogerRester?.length ?? 0}
              nyckelnamn={
                vanster ? aktivaPar.map((p) => findColumn(vanster, p.vansterColId)?.name ?? '') : []
              }
            />
          </div>
        )}
      </div>

      {steg !== 3 && vanster && hoger && (
        <Dataprov
          vanster={vanster}
          hoger={hoger}
          par={aktivaPar}
          oppet={provOppet}
          onVaxla={() => setProvOppet((v) => !v)}
          onValjVanster={(id) => andraPar(aktivaPar.length - 1, { vansterColId: id })}
          onValjHoger={(id) => andraPar(aktivaPar.length - 1, { hogerColId: id })}
        />
      )}

      <div class="slaihop__fot">
        {steg === 3 && vanster ? (
          <Resultatval
            nyFil={nyFil}
            onVal={setNyFil}
            samma={tf('I {0}', vanster.name)}
            text={
              nyFil
                ? `${tf('Resultatet får {0}.', raderText(resultatrader))} ${t('Det blir en ny flik. Källfilerna rörs inte.')}`
                : `${tf('Resultatet får {0}.', raderText(resultatrader))} ${tf('{0} skrivs om med de nya kolumnerna. Ctrl+Z tar tillbaka det.', vanster.name)}`
            }
          />
        ) : (
          <span class="slaihop__fot__text">
            {rester > 0 && !tarMedHoger ? tf('{0} rader hittar ingen partner.', formatCount(rester)) : ''}
            {(matchning?.vansterFlera ?? 0) > 0 &&
              ` ${tf('{0} matchar flera och behöver ett val.', formatCount(matchning!.vansterFlera))}`}
          </span>
        )}
        <button class="knapp knapp--tyst" onClick={stangSlaIhop}>
          {t('Avbryt')}
        </button>
        {steg > 1 && (
          <button class="knapp" onClick={() => setSteg((steg - 1) as 1 | 2)}>
            {t('← Tillbaka')}
          </button>
        )}
        {steg === 3 && (
          <button class="knapp" disabled={!matchning} title={t('Se hela resultatet utan att något sparas.')} onClick={() => setGranskar(true)}>
            {t('Förhandsgranska')}
          </button>
        )}
        {steg === 3 && (
          <button
            class="knapp"
            disabled={!matchning || rester + matchning.vansterFlera === 0}
            title={
              !matchning
                ? t('Välj minst ett kolumnpar först.')
                : rester + matchning.vansterFlera === 0
                  ? t('Ingen rad blev över och ingen matchar flera — det finns inget att beta av.')
                  : t(
                      'Gå igenom raderna som inte matchade, och de som matchar flera, innan filerna slås ihop.',
                    )
            }
            onClick={tillVerkstaden}
          >
            {t('Beta av resten…')}
          </button>
        )}
        {steg < 3 ? (
          <button
            class="knapp knapp--primar"
            disabled={!kanGaVidare}
            title={!kanGaVidare ? t('Välj ett kolumnpar som ger träffar först.') : undefined}
            onClick={() => setSteg((steg + 1) as 2 | 3)}
          >
            {steg === 1 ? t('Nästa: vad ska hämtas →') : t('Nästa: se resultatet →')}
          </button>
        ) : (
          <button
            class="knapp knapp--primar"
            disabled={!matchning || matchning.vansterMatchade === 0}
            onClick={kor}
          >
            {t('Hämta kolumnerna')}
          </button>
        )}
      </div>
      {granskar && vanster && (
        <Forhandsgranskning
          frame={granskram}
          text={nyFil ? t('Det blir en ny flik. Källfilerna rörs inte.') : tf('{0} skrivs om med de nya kolumnerna. Ctrl+Z tar tillbaka det.', vanster.name)}
          knapp={t('Hämta kolumnerna')}
          kanKora={!!matchning && matchning.vansterMatchade > 0}
          onKor={kor}
          onTillbaka={() => setGranskar(false)}
        />
      )}
    </div>
  )
}

/* ---------- Rutorna ---------- */

/**
 * De första raderna ur en fil, med nyckeln främst.
 *
 * Nyckelkolumnen läggs först och märks. På en fil med tjugo kolumner ligger
 * den man matchar på annars utanför bild, och då säger provet ingenting om
 * det man faktiskt håller på med.
 *
 * Under varje nyckelvärde står den **normaliserade** formen när den skiljer
 * sig — `Öberg` blir `oberg`. Det är den enda platsen i verktyget där man kan
 * se vad en matchningstyp faktiskt gör, och den ersätter en beskrivning som
 * ändå måste tros på.
 */
function Filprov(props: {
  frame: Frame
  nycklar: string[] | null
  nyckelkolumner: readonly ColumnId[]
}) {
  const { frame } = props
  // Nyckeldelen hör till *parets* plats i listan, inte till kolumnens plats i
  // tabellen. Saknas ett pars kolumn i den här filen skulle en positionell
  // koppling annars visa fel nyckel under rätt värde.
  const nycklarna = props.nyckelkolumner
    .map((id, parIndex) => ({ col: findColumn(frame, id), parIndex }))
    .filter((x): x is { col: Column; parIndex: number } => x.col !== undefined)
  const nyckelSet = new Set(nycklarna.map((x) => x.col.id))
  const ordnade: { col: Column; parIndex: number | null }[] = [
    ...nycklarna.map((x) => ({ col: x.col, parIndex: x.parIndex })),
    ...visibleColumns(frame)
      .filter((c) => !nyckelSet.has(c.id))
      .map((c) => ({ col: c, parIndex: null })),
  ]
  const antal = Math.min(FILPROVSRADER, frame.rowCount)

  return (
    <div class="ruta kolkarta__fil-2">
      <div class="ruta__rubrik">
        <span class="kolkarta__filprick" aria-hidden="true" />
        {frame.name}
        <span class="panel__rubrik__antal">
          {antal === frame.rowCount
            ? raderText(frame.rowCount)
            : tf('{0} av {1}', formatCount(antal), raderText(frame.rowCount))}
        </span>
      </div>
      <div class="ruta__kropp ruta__kropp--tabell">
        <div class="fortab__omslag">
          <table class="fortab">
            <thead>
              <tr>
                {ordnade.map(({ col, parIndex }) => (
                  <th key={col.id} class={parIndex !== null ? 'fortab__nyckel' : undefined}>
                    {col.name}
                    {parIndex !== null && <span class="fortab__nyckelmark"> {t('nyckel')}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: antal }, (_, r) => {
                const delar = props.nycklar ? (props.nycklar[r] ?? '').split(NYCKELAVSKILJARE) : []
                return (
                  <tr key={r}>
                    {ordnade.map(({ col, parIndex }) => {
                      const rått = getCell(col, r)
                      const nyckel = parIndex === null ? undefined : delar[parIndex]
                      return (
                        <td key={col.id} class={parIndex !== null ? 'fortab__nyckel' : undefined}>
                          {rått}
                          {nyckel !== undefined && nyckel !== '' && nyckel !== rått && (
                            <span class="fortab__norm">{nyckel}</span>
                          )}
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

/** Radens värden i nyckelkolumnerna plus de första övriga, för en kort text. */
function radtext(frame: Frame, nycklar: readonly ColumnId[], rad: number): string {
  const ider = [
    ...nycklar.filter((id) => findColumn(frame, id) !== undefined),
    ...visibleColumns(frame)
      .filter((c) => !nycklar.includes(c.id))
      .slice(0, 2)
      .map((c) => c.id),
  ]
  const delar = ider.map((id) => cellText(frame, id, rad)).filter((t) => t !== '')
  // `||`, inte `??`: sourceRow är 0 för rader som lagts till för hand, och
  // "rad 0" är ett radnummer som inte finns. Samma fall som i Verkstad.tsx.
  return delar.length > 0 ? delar.join(' · ') : `rad ${frame.sourceRow[rad] || rad + 1}`
}

/**
 * Hur raderna paras ihop.
 *
 * Det här är rutan som svarar på frågan siffrorna aldrig kan svara på: *är
 * det rätt rader som hittade varandra?* Åtta träffar av sexton kan lika gärna
 * vara åtta rätta som åtta slumpmässiga, och skillnaden syns bara när man ser
 * paren.
 *
 * Raderna kommer ur `forhandsurval`, som blandar träffar och icke-träffar i
 * den proportion de faktiskt har. Att bara visa de första tio vore att låta
 * slumpen bestämma om rutan ser lugnande eller alarmerande ut.
 */
function Paren(props: {
  vanster: Frame | null
  hoger: Frame | null
  matchning: Matchning | null
  urval: Forhandsval
  aktivaPar: readonly Matchningspar[]
}) {
  const { vanster, hoger, matchning } = props

  const partner = useMemo(() => {
    const karta = new Map<number, number[]>()
    if (!matchning) return karta
    for (const { v, h } of matchning.par) {
      const lista = karta.get(v)
      if (lista) lista.push(h)
      else karta.set(v, [h])
    }
    return karta
  }, [matchning])

  return (
    <div class="ruta">
      <div class="ruta__rubrik">{t('Så här paras de')}</div>
      <div class="ruta__kropp">
        {!vanster || !hoger || !matchning ? (
          <p class="restlista__tom">{t('Välj ett kolumnpar, så visas de första paren här.')}</p>
        ) : props.urval.vanster.length + props.urval.hoger.length === 0 ? (
          <p class="restlista__tom">{t('Inga rader att visa.')}</p>
        ) : (
          props.urval.vanster.map((v) => {
            const traffar = partner.get(v) ?? []
            return (
              <div class={`slaihop__paret${traffar.length === 0 ? ' slaihop__paret--utan' : ''}`} key={v}>
                <div class="forslag__rad">
                  <span class="kolkarta__filprick kolkarta__fil-1" aria-hidden="true" />
                  {radtext(
                    vanster,
                    props.aktivaPar.map((p) => p.vansterColId),
                    v,
                  )}
                </div>
                {traffar.length === 0 ? (
                  <div class="forslag__rad slaihop__ingen">{t('✕ ingen partner')}</div>
                ) : (
                  <div class="forslag__rad">
                    <span class="kolkarta__filprick kolkarta__fil-2" aria-hidden="true" />
                    {radtext(
                      hoger,
                      props.aktivaPar.map((p) => p.hogerColId),
                      traffar[0]!,
                    )}
                    {traffar.length > 1 && (
                      <span class="slaihop__flera">
                        {' '}
                        {tf('+{0} till', formatCount(traffar.length - 1))}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
        {/*
          Högerraderna sist, med samma form men spegelvänd: inget att para
          ihop med på stommens sida. Utan dem visar rutan inte det man just
          slog på, och en förhandsvisning som utelämnar hälften av vad som
          händer är sämre än ingen alls.
        */}
        {vanster &&
          hoger &&
          matchning &&
          props.urval.hoger.map((h) => (
            <div class="slaihop__paret slaihop__paret--bara" key={`h${h}`}>
              <div class="forslag__rad slaihop__ingen">
                {tf('✕ ingen rad i {0}', vanster.name)}
              </div>
              <div class="forslag__rad">
                <span class="kolkarta__filprick kolkarta__fil-2" aria-hidden="true" />
                {radtext(
                  hoger,
                  props.aktivaPar.map((p) => p.hogerColId),
                  h,
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

/**
 * Hur resultatet blir.
 *
 * Rutan visar **sömmen först**: nyckelkolumnen och de hämtade kolumnerna
 * direkt efter den. En sammanslagen fil har lätt tretton kolumner och ryms
 * inte i en ruta, men frågan man ställer är aldrig "hur ser hela filen ut"
 * utan "kom rätt värden över?". Resten nås genom att skrolla i sidled.
 */
function Resultatet(props: {
  forhand: Frame | null
  /** En post per rad i `forhand`; `h === null` betyder att raden blev utan partner. */
  plan: readonly Planpost[]
  matchning: Matchning | null
  vansterRader: number
  /** Antal kolumner vänsterfilen bidrar med — allt efter dem är hämtat. */
  vansterKolumner: number
  flertraff: Flertraff
  /** Antal högerrader som följer med utan partner, noll när bara stommen gäller. */
  hogerRader: number
  nyckelnamn: readonly string[]
}) {
  const { forhand, matchning } = props

  /*
   * Hur många rader resultatet får i sin helhet.
   *
   * Vid *En rad per träff* blir filen längre än vänsterfilen, och det talet
   * står idag ingenstans — man ser att en rad matchar tre, men aldrig vad det
   * gör med filen. Planen i `slaIhop` ger en post per par plus en per rad utan
   * träff, så talet går att räkna utan att bygga ramen.
   */
  const totaltAntal =
    matchning === null
      ? null
      : (props.flertraff === 'duplicera'
          ? matchning.par.length + matchning.vansterUtan.length
          : props.vansterRader) + props.hogerRader

  /*
   * Sömmen först: nyckeln, sedan de hämtade kolumnerna.
   *
   * Gränsen räknas ur vänsterfilens kolumnantal och inte ur hur många man
   * kryssat i — `slaIhop` kopierar alltid alla vänsterkolumner och lägger de
   * hämtade efter dem, så det är den enda gräns som inte kan glida.
   */
  const ordnade = useMemo(() => {
    if (!forhand) return []
    const kvar = forhand.columns.slice(0, props.vansterKolumner)
    const hamtade = forhand.columns.slice(props.vansterKolumner)
    const nycklar = kvar.filter((c) => props.nyckelnamn.includes(c.name))
    const ovriga = kvar.filter((c) => !props.nyckelnamn.includes(c.name))
    return [
      ...nycklar.map((col) => ({ col, hamtad: false })),
      ...hamtade.map((col) => ({ col, hamtad: true })),
      ...ovriga.map((col) => ({ col, hamtad: false })),
    ]
  }, [forhand, props.vansterKolumner, props.nyckelnamn.join('|')])

  return (
    <div class="ruta">
      <div class="ruta__rubrik">
        {t('Så här blir resultatet')}
        {forhand && totaltAntal !== null && (
          <span class="panel__rubrik__antal">
            {tf(
              '{0} av {1}, valda ur hela filen',
              formatCount(forhand.rowCount),
              raderText(totaltAntal),
            )}
            {props.hogerRader > 0 &&
              ` · ${tf('alla {0} som bara finns i den andra filen är med', formatCount(props.hogerRader))}`}
          </span>
        )}
      </div>
      <div class="ruta__kropp ruta__kropp--tabell">
        {!forhand ? (
          <p class="restlista__tom">{t('Välj ett kolumnpar, så visas resultatet här.')}</p>
        ) : (
          <div class="fortab__omslag">
            <table class="fortab">
              <thead>
                <tr>
                  {ordnade.map(({ col }) => (
                    <th key={col.id}>{col.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: forhand.rowCount }, (_, r) => {
                  // Utan partner är hela den hämtade halvan frånvarande, inte
                  // tom. Ett tomt värde ur en rad som *hade* en partner är
                  // något helt annat — det är ett värde som saknades i filen —
                  // och att måla dem lika vore att påstå att de betyder samma
                  // sak.
                  const utanPartner = props.plan[r]?.h === null
                  // Spegelbilden: en rad som bara finns i den andra filen har
                  // ingen stomme att hämta ur, så där är det den vänstra
                  // halvan som är frånvarande.
                  const utanStomme = props.plan[r]?.v === null
                  return (
                    <tr key={r}>
                      {ordnade.map(({ col, hamtad }) => {
                        const v = getCell(col, r)
                        const saknas = hamtad ? utanPartner : utanStomme
                        return (
                          <td
                            key={col.id}
                            class={saknas ? 'fortab__utan' : undefined}
                            title={
                              saknas
                                ? t(
                                    hamtad
                                      ? 'Raden hittade ingen partner'
                                      : 'Raden finns bara i den andra filen',
                                  )
                                : undefined
                            }
                          >
                            {v}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

/** Filväljaren, som i kombineringsvyn. Vyn ska aldrig vara en återvändsgränd. */
function Filknappar(props: {
  onFiler: (files: File[]) => void
  onExempelpar?: () => void
  visaExempel?: boolean
}) {
  const filinput = useRef<HTMLInputElement>(null)
  return (
    <div class="faltrad">
      <button class="knapp" onClick={() => filinput.current?.click()}>
        {t('Öppna fil…')}
      </button>
      {props.visaExempel && props.onExempelpar && (
        <button class="knapp knapp--tyst" onClick={props.onExempelpar}>
          {t('Öppna exempelparet')}
        </button>
      )}
      <input
        ref={filinput}
        type="file"
        accept=".csv,.txt,.tsv,.xlsx,text/csv,text/plain"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = Array.from((e.currentTarget as HTMLInputElement).files ?? [])
          if (files.length > 0) props.onFiler(files)
          ;(e.currentTarget as HTMLInputElement).value = ''
        }}
      />
    </div>
  )
}

/**
 * En ruta med rader som blev över. Med rader i är den en knapp in i
 * verkstaden, där de går att para för hand, skriva av eller exportera.
 */
function Restruta({
  antal,
  varn,
  etikett,
  forsta,
  onKlick,
  val,
}: {
  antal: number
  varn?: boolean
  etikett: string
  forsta: string | null
  onKlick: () => void
  /** Ett val som hör till rutan, t.ex. att ta med raderna ändå. Visas under länken. */
  val?: { text: string; pa: boolean; onKlick: () => void }
}) {
  const inre = (
    <>
      <b>{formatCount(antal)}</b>
      <span>
        {etikett}
        {forsta && (
          <span class="talruta__namn">
            {': '}
            {forsta}
            {antal > 1 && ` ${tf('+{0} till', formatCount(antal - 1))}`}
          </span>
        )}
      </span>
      {antal > 0 && <span class="talruta__lank">{t('Ta hand om dem ›')}</span>}
    </>
  )
  if (antal === 0) return <div class="talruta">{inre}</div>
  return (
    <div class={`talruta talruta--knapp${varn ? ' talruta--varn' : ''}`}>
      <button
        class="talruta__kropp"
        title={t('Öppna verkstaden: para raderna för hand, skriv av dem eller exportera listan.')}
        onClick={onKlick}
      >
        {inre}
      </button>
      {val && (
        <label class="talruta__val">
          <input type="checkbox" checked={val.pa} onChange={val.onKlick} />
          {val.text}
        </label>
      )}
    </div>
  )
}

/* ---------- Dataprovet i steg 1 ---------- */

const PROVRADER = 6

/**
 * Båda filerna sida vid sida, i kompakt format, längst ned i steg 1.
 *
 * Regeln är svår att välja utan att se vad som faktiskt står i kolumnerna,
 * så här ligger de första raderna ur varje fil under paren, hopfällda tills
 * man ber om dem. Kolumnerna som ingår i regeln är markerade, och ett klick
 * på en rubrik sätter den kolumnen i regeln: man pekar på det man ser.
 */
function Dataprov(props: {
  vanster: Frame
  hoger: Frame
  par: Matchningspar[]
  oppet: boolean
  onVaxla: () => void
  onValjVanster: (id: ColumnId) => void
  onValjHoger: (id: ColumnId) => void
}) {
  const iRegel = new Set<ColumnId>()
  for (const p of props.par) {
    iRegel.add(p.vansterColId)
    iRegel.add(p.hogerColId)
  }
  const tabell = (frame: Frame, onValj: (id: ColumnId) => void, farg: 1 | 2) => {
    const kolumner = visibleColumns(frame)
    const rader = Math.min(PROVRADER, frame.rowCount)
    return (
      <div class={`filprov__fil kolkarta__fil-${farg}`}>
        <div class="filprov__namn">
          <span class="kolkarta__filprick" aria-hidden="true" />
          {frame.name} <span class="filprov__antal">{tf('{0} av {1}', formatCount(rader), raderText(frame.rowCount))}</span>
        </div>
        <div class="filprov__rull">
          <table class="filprov__tabell">
            <thead>
              <tr>
                {kolumner.map((c) => (
                  <th key={c.id} class={iRegel.has(c.id) ? 'filprov__th filprov__th--regel' : 'filprov__th'}>
                    <button type="button" class="filprov__valj" title={t('Använd i regeln')} onClick={() => onValj(c.id)}>
                      {c.name}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rader }, (_, r) => (
                <tr key={r}>
                  {kolumner.map((c) => (
                    <td key={c.id} class={iRegel.has(c.id) ? 'filprov__td--regel' : undefined}>
                      {cellText(frame, c.id, frame.view[r] ?? r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  return (
    <div class={props.oppet ? 'filprov filprov--oppet' : 'filprov'}>
      <button type="button" class="filprov__knapp" aria-expanded={props.oppet} onClick={props.onVaxla}>
        <span class="filprov__pil" aria-hidden="true">{props.oppet ? '▾' : '▸'}</span>
        {t('Titta i filerna')}
        <span class="filprov__hjalp">
          {props.oppet ? t('Klicka på en rubrik för att använda kolumnen i regeln.') : t('De första raderna ur båda, sida vid sida.')}
        </span>
      </button>
      {props.oppet && (
        <div class="filprov__tva">
          {tabell(props.vanster, props.onValjVanster, 1)}
          {tabell(props.hoger, props.onValjHoger, 2)}
        </div>
      )}
    </div>
  )
}
