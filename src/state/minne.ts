import { signal } from '@preact/signals'
import type { Column, ColumnId, ColumnType, Frame } from '../core/types.js'
import { stegetsKolumner, type Profilsteg } from '../core/ops/profil.js'
import type { Riktning, Sorteringsgrund, Sorteringsniva } from '../core/ops/sort.js'
import { nyRegelId, type Filter, type Filterregel, type Operator } from '../core/ops/filter.js'
import { getCell } from '../core/frame/column.js'
import { LAGRINGSPREFIX } from '../version.js'

/**
 * Minnet: saker man alltid vill ha gjort, oavsett vilken fil de dyker upp i.
 *
 * Profilerna är inspelningar som körs i ordning på en fil som ser likadan ut
 * som förra gången. Minnet är det andra fallet: en lista av fakta. Testkonton
 * som ska bort var de än finns, kolumner som alltid ska bort. Minnet gör
 * aldrig något självt — det som matchar visas i Städa, och man väljer.
 *
 * Det lär sig bara när man säger till: knappen *Kom ihåg?* i notisen efter
 * en borttagning. Avstängt tills man slår på det; frågan ställs en gång.
 */

export const MINNESVERSION = 2

/** `aldrig` är *Fråga inte igen*: avstängt, och notisen föreslår inte heller. */
export type Minneslage = 'av' | 'pa' | 'aldrig'

/** En rad som ska bort: ett eller flera värden under sina kolumnnamn. */
export interface Radminne {
  id: string
  varden: { namn: string; varde: string }[]
  /** Alla värdena ska stå på samma rad. Standard: något av dem räcker. */
  alla?: boolean
}

/**
 * Ett prov på en kolumns innehåll, taget när den togs bort: typen och upp
 * till femtio olika värden. Det är den utökade kontrollen för kolumner som
 * heter något vanligt, som *Name*: namnet räcker inte, innehållet ska likna.
 */
export interface Kolumnprov {
  typ: ColumnType
  varden: string[]
}

/** En kolumn som ska bort, känd på sitt namn. */
export interface Kolumnminne {
  id: string
  namn: string
  /** Namnet ska stämma exakt, med skiftläge och blanksteg. Standard: ungefär. */
  exakt?: boolean
  /** Provet, om ett togs. Används bara när `kravProv` är satt. */
  prov?: Kolumnprov
  /** Den utökade kontrollen: innehållet ska likna provet. */
  kravProv?: boolean
  /** Kolumnnamnen i filen där kolumnen togs bort: filens *fingeravtryck*. */
  fil?: string[]
  /** Den utökade kontrollen: filen ska se ut som samma sorts import, minst `FILANDEL` av namnen i `fil` ska finnas. */
  kravFil?: boolean
}

/** Andelen av de ihågkomna kolumnnamnen som ska finnas för att en fil ska räknas som samma sorts import. */
export const FILANDEL = 0.8

/** En kolumn som ska ligga på en viss plats, räknat från 1. */
export interface Platsminne {
  id: string
  namn: string
  plats: number
}

/** Kolumner som ska ligga intill varandra, i den här ordningen. */
export interface Gruppminne {
  id: string
  namn: string[]
}

/**
 * Namn som betyder samma kolumn: `username`, `Användarnamn`, `SamAccountName`.
 * Gäller överallt i Minnet — rader, kolumner, platser och grupper — så att en
 * post skriven mot en fil känns igen i nästa, där kolumnen heter något annat.
 */
export interface Namngrupp {
  id: string
  varianter: string[]
}

/**
 * En kolumn som alltid ska byta namn: *Users* ska heta *Användare*. Ett
 * eller flera gamla namn, ett nytt. Skiljer sig från namnvarianterna: en
 * namngrupp säger bara att namnen *är* samma kolumn, så att reglerna känner
 * igen den; ett namnbyte skriver faktiskt om rubriken i filen. Namnen i ett
 * namnbyte räknas också som varianter, så att en regel skriven mot *Users*
 * hittar kolumnen även efter bytet (Tim, 2026-12-27).
 */
export interface Namnbyte {
  id: string
  /** Namnen som ska bytas, ett eller flera. Jämförs utan skiftläge och blanksteg. */
  fran: string[]
  till: string
  /** `auto` byter när filen öppnas; `foresla` väntar i Städa. Standard är automatiskt. */
  lage: 'foresla' | 'auto'
}

/**
 * Ett verktyg som alltid ska köras: samma data som ett profilsteg, bundet till
 * kolumnnamn i stället för till en fil. `auto` körs när en fil öppnas och har
 * kolumnen; `foresla` väntar i Städa. Standard är att föreslå.
 */
export interface Verktygsregel {
  id: string
  steg: Profilsteg
  lage: 'foresla' | 'auto'
  /** Satt: steget körs på alla kolumner av den typen i filen, i stället för på namnen i `steg`. */
  allaAvTyp?: ColumnType
}

const KOLUMNTYPER: ColumnType[] = ['text', 'number', 'date', 'email', 'bool', 'empty']

/**
 * En sparad sortering: nivåerna med kolumn*namn*, så att den går att slå
 * på i nästa fil av samma sort. Sparas från Sortera-panelen när Minnet är
 * på; i Minnet-panelen går den bara att ta bort (Tim, 2026-12-27).
 */
export interface Snabbsortering {
  id: string
  namn: string
  nivaer: { kolumn: string; riktning: Riktning; grund?: Sorteringsgrund }[]
}

/** Ett sparat filter, med kolumnnamn i stället för id:n. Avslagna regler följer inte med. */
export interface Snabbfilter {
  id: string
  namn: string
  koppling: Filter['koppling']
  inverterat?: boolean
  regler: { kolumn: string; operator: Operator; varde: string; varde2?: string; varden?: string[]; versalkanslig?: boolean }[]
}

export interface Minne {
  rader: Radminne[]
  kolumner: Kolumnminne[]
  platser: Platsminne[]
  grupper: Gruppminne[]
  namn: Namngrupp[]
  namnbyten: Namnbyte[]
  verktyg: Verktygsregel[]
  sorteringar: Snabbsortering[]
  filter: Snabbfilter[]
}

const TOMT_MINNE: Minne = { rader: [], kolumner: [], platser: [], grupper: [], namn: [], namnbyten: [], verktyg: [], sorteringar: [], filter: [] }

export interface Minnesfil {
  format: 'csv-verkstan-minne'
  version: number
  minne: Minne
}

const NYCKEL = `${LAGRINGSPREFIX}.minne`
const LAGESNYCKEL = `${LAGRINGSPREFIX}.minne.lage`
const MINNENNYCKEL = `${LAGRINGSPREFIX}.minnen`
const AKTIVTNYCKEL = `${LAGRINGSPREFIX}.minne.aktivt`

/**
 * Ett namngivet minne i webbläsaren. Man kan ha flera, ett per sorts fil
 * man jobbar med, och byta aktivt i panelen (Tim, 2026-12-26). `minnet`
 * är alltid det aktiva; listan här bär de andra.
 */
export interface Minnesmall {
  id: string
  namn: string
  minne: Minne
}

export const STANDARDNAMN = 'Standard'

const start = lasMinnen()
export const minnet = signal<Minne>(start.aktivt.minne)
/** Alla minnen, det aktiva inräknat (dess innehåll i listan kan ligga efter `minnet`; `minnen()` ger det färska). */
export const minneslista = signal<Minnesmall[]>(start.alla)
export const aktivtMinneId = signal<string>(start.aktivt.id)
export const minneslage = signal<Minneslage>(lasLage())

/** Minnena med det aktiva uppdaterat. */
export function minnen(): Minnesmall[] {
  return minneslista.value.map((m) => (m.id === aktivtMinneId.value ? { ...m, minne: minnet.value } : m))
}

export function aktivtMinne(): Minnesmall {
  return minnen().find((m) => m.id === aktivtMinneId.value) ?? { id: aktivtMinneId.value, namn: STANDARDNAMN, minne: minnet.value }
}

/** Byter aktivt minne. Det som var aktivt sparas i listan först. */
export function valjMinne(id: string): void {
  if (id === aktivtMinneId.value) return
  const alla = minnen()
  const nytt = alla.find((m) => m.id === id)
  if (!nytt) return
  minneslista.value = alla
  aktivtMinneId.value = id
  minnet.value = nytt.minne
  skriv()
}

/** Ett nytt, tomt minne som blir aktivt. Returnerar dess id. */
export function nyttMinne(namn: string): string {
  const mall: Minnesmall = { id: nyttId(), namn: namn.trim() || STANDARDNAMN, minne: TOMT_MINNE }
  minneslista.value = [...minnen(), mall]
  aktivtMinneId.value = mall.id
  minnet.value = TOMT_MINNE
  skriv()
  return mall.id
}

/** En kopia av ett minne, med nytt namn, som blir aktivt. Posterna får egna id:n. */
export function kopieraMinne(id: string, namn: string): string | null {
  const kalla = minnen().find((m) => m.id === id)
  if (!kalla) return null
  const m = kalla.minne
  const kopia: Minne = {
    rader: m.rader.map((x) => ({ ...x, id: nyttId(), varden: x.varden.map((v) => ({ ...v })) })),
    kolumner: m.kolumner.map((x) => ({ ...x, id: nyttId() })),
    platser: m.platser.map((x) => ({ ...x, id: nyttId() })),
    grupper: m.grupper.map((x) => ({ ...x, id: nyttId(), namn: [...x.namn] })),
    namn: m.namn.map((x) => ({ ...x, id: nyttId(), varianter: [...x.varianter] })),
    namnbyten: m.namnbyten.map((x) => ({ ...x, id: nyttId(), fran: [...x.fran] })),
    verktyg: m.verktyg.map((x) => ({ ...x, id: nyttId() })),
    sorteringar: m.sorteringar.map((x) => ({ ...x, id: nyttId(), nivaer: x.nivaer.map((n) => ({ ...n })) })),
    filter: m.filter.map((x) => ({ ...x, id: nyttId(), regler: x.regler.map((r) => ({ ...r })) })),
  }
  const mall: Minnesmall = { id: nyttId(), namn: namn.trim() || `${kalla.namn} (kopia)`, minne: kopia }
  minneslista.value = [...minnen(), mall]
  aktivtMinneId.value = mall.id
  minnet.value = kopia
  skriv()
  return mall.id
}

export function dopOmMinne(id: string, namn: string): void {
  if (namn.trim() === '') return
  minneslista.value = minnen().map((m) => (m.id === id ? { ...m, namn: namn.trim() } : m))
  skriv()
}

/** Tar bort ett minne. Det sista går inte att ta bort; är det det aktiva blir ett annat aktivt. */
export function taBortMinne(id: string): void {
  const alla = minnen()
  if (alla.length <= 1) return
  const kvar = alla.filter((m) => m.id !== id)
  minneslista.value = kvar
  if (id === aktivtMinneId.value) {
    aktivtMinneId.value = kvar[0]!.id
    minnet.value = kvar[0]!.minne
  }
  skriv()
}

function lasMinnen(): { alla: Minnesmall[]; aktivt: Minnesmall } {
  let alla: Minnesmall[] = []
  try {
    const rått = localStorage.getItem(MINNENNYCKEL)
    if (rått) {
      const d = JSON.parse(rått) as unknown
      if (Array.isArray(d))
        for (const m of d as Partial<Minnesmall>[])
          if (typeof m === 'object' && m !== null && typeof m.id === 'string' && typeof m.namn === 'string')
            alla.push({ id: m.id, namn: m.namn, minne: tolkaMinne(m.minne) ?? TOMT_MINNE })
    }
  } catch {
    alla = []
  }
  // Första gången efter uppgraderingen: det gamla enda minnet blir *Standard*.
  if (alla.length === 0) alla = [{ id: nyttId(), namn: STANDARDNAMN, minne: las() }]
  let aktivtId: string | null = null
  try {
    aktivtId = localStorage.getItem(AKTIVTNYCKEL)
  } catch {
    aktivtId = null
  }
  const aktivt = alla.find((m) => m.id === aktivtId) ?? alla[0]!
  return { alla, aktivt }
}

/**
 * Det som väntar på att läggas in: raderna som just togs bort, eller
 * kolumnen. Panelen till höger läser härifrån. Sätts av notisens *Kom ihåg?*
 * och töms när panelen gjort sitt.
 */
export type Minnesforslag =
  | { typ: 'rader'; kolumner: string[]; rader: Record<string, string>[] }
  | { typ: 'kolumn'; namn: string; prov?: Kolumnprov; fil?: string[] }
  | { typ: 'plats'; namn: string; plats: number; vanster: string | null; hoger: string | null }
  | { typ: 'verktyg'; steg: Profilsteg[] }
  | { typ: 'namnbyte'; fran: string; till: string }

export const minnesforslag = signal<Minnesforslag | null>(null)

/* ---------- Lagring ---------- */

function las(): Minne {
  try {
    const rått = localStorage.getItem(NYCKEL)
    if (rått === null) return TOMT_MINNE
    return tolkaMinne(JSON.parse(rått)) ?? TOMT_MINNE
  } catch {
    return TOMT_MINNE
  }
}

function lasLage(): Minneslage {
  try {
    const v = localStorage.getItem(LAGESNYCKEL)
    return v === 'pa' || v === 'aldrig' ? v : 'av'
  } catch {
    return 'av'
  }
}

function skriv(): void {
  try {
    localStorage.setItem(NYCKEL, JSON.stringify(minnet.value))
    localStorage.setItem(MINNENNYCKEL, JSON.stringify(minnen()))
    localStorage.setItem(AKTIVTNYCKEL, aktivtMinneId.value)
  } catch {
    // Full eller blockerad lagring: Minnet gäller för sessionen.
  }
}

export function sattMinneslage(lage: Minneslage): void {
  minneslage.value = lage
  try {
    localStorage.setItem(LAGESNYCKEL, lage)
  } catch {
    // Se ovan.
  }
}

/* ---------- Tolkning ---------- */

function tolkaMinne(data: unknown): Minne | null {
  if (typeof data !== 'object' || data === null) return null
  const d = data as { rader?: unknown; kolumner?: unknown; platser?: unknown; grupper?: unknown; namn?: unknown; namnbyten?: unknown; verktyg?: unknown; sorteringar?: unknown; filter?: unknown }
  const rader: Radminne[] = []
  if (Array.isArray(d.rader)) {
    for (const r of d.rader) {
      if (typeof r !== 'object' || r === null || !Array.isArray((r as Radminne).varden)) continue
      const varden = (r as Radminne).varden.filter(
        (v) => typeof v === 'object' && v !== null && typeof v.namn === 'string' && typeof v.varde === 'string',
      )
      if (varden.length > 0) {
        const post: Radminne = { id: typeof (r as Radminne).id === 'string' ? (r as Radminne).id : nyttId(), varden }
        if ((r as Radminne).alla === true) post.alla = true
        rader.push(post)
      }
    }
  }
  const kolumner: Kolumnminne[] = []
  if (Array.isArray(d.kolumner)) {
    for (const k of d.kolumner as Partial<Kolumnminne>[]) {
      if (typeof k !== 'object' || k === null || typeof k.namn !== 'string') continue
      const post: Kolumnminne = { id: typeof k.id === 'string' ? k.id : nyttId(), namn: k.namn }
      if (k.exakt === true) post.exakt = true
      if (k.kravProv === true) post.kravProv = true
      if (k.kravFil === true) post.kravFil = true
      if (Array.isArray(k.fil)) post.fil = k.fil.filter((v): v is string => typeof v === 'string')
      if (typeof k.prov === 'object' && k.prov !== null && typeof k.prov.typ === 'string' && Array.isArray(k.prov.varden))
        post.prov = { typ: k.prov.typ, varden: k.prov.varden.filter((v): v is string => typeof v === 'string') }
      kolumner.push(post)
    }
  }
  const platser: Platsminne[] = []
  if (Array.isArray(d.platser)) {
    for (const p of d.platser as Partial<Platsminne>[]) {
      if (typeof p === 'object' && p !== null && typeof p.namn === 'string' && typeof p.plats === 'number' && p.plats >= 1)
        platser.push({ id: typeof p.id === 'string' ? p.id : nyttId(), namn: p.namn, plats: Math.floor(p.plats) })
    }
  }
  const grupper: Gruppminne[] = []
  if (Array.isArray(d.grupper)) {
    for (const g of d.grupper as Partial<Gruppminne>[]) {
      if (typeof g !== 'object' || g === null || !Array.isArray(g.namn)) continue
      const namn = g.namn.filter((n): n is string => typeof n === 'string' && n.trim() !== '')
      if (namn.length >= 2) grupper.push({ id: typeof g.id === 'string' ? g.id : nyttId(), namn })
    }
  }
  const namn: Namngrupp[] = []
  if (Array.isArray(d.namn)) {
    for (const g of d.namn as Partial<Namngrupp>[]) {
      if (typeof g !== 'object' || g === null || !Array.isArray(g.varianter)) continue
      const varianter = g.varianter.filter((n): n is string => typeof n === 'string' && n.trim() !== '')
      if (varianter.length >= 2) namn.push({ id: typeof g.id === 'string' ? g.id : nyttId(), varianter })
    }
  }
  const namnbyten: Namnbyte[] = []
  if (Array.isArray(d.namnbyten)) {
    for (const b of d.namnbyten as Partial<Namnbyte>[]) {
      if (typeof b !== 'object' || b === null || typeof b.till !== 'string' || b.till.trim() === '' || !Array.isArray(b.fran)) continue
      const fran = b.fran.filter((n): n is string => typeof n === 'string' && n.trim() !== '')
      if (fran.length === 0) continue
      namnbyten.push({ id: typeof b.id === 'string' ? b.id : nyttId(), fran, till: b.till, lage: b.lage === 'foresla' ? 'foresla' : 'auto' })
    }
  }
  const verktyg: Verktygsregel[] = []
  if (Array.isArray(d.verktyg)) {
    for (const v of d.verktyg as Partial<Verktygsregel>[]) {
      if (typeof v !== 'object' || v === null || typeof v.steg !== 'object' || v.steg === null || typeof (v.steg as Profilsteg).typ !== 'string') continue
      const regel: Verktygsregel = { id: typeof v.id === 'string' ? v.id : nyttId(), steg: v.steg as Profilsteg, lage: v.lage === 'auto' ? 'auto' : 'foresla' }
      if (typeof v.allaAvTyp === 'string' && KOLUMNTYPER.includes(v.allaAvTyp)) regel.allaAvTyp = v.allaAvTyp
      verktyg.push(regel)
    }
  }
  const sorteringar: Snabbsortering[] = []
  if (Array.isArray(d.sorteringar)) {
    for (const x of d.sorteringar as Partial<Snabbsortering>[]) {
      if (typeof x !== 'object' || x === null || typeof x.namn !== 'string' || !Array.isArray(x.nivaer)) continue
      const nivaer = x.nivaer.filter(
        (n): n is Snabbsortering['nivaer'][number] =>
          typeof n === 'object' && n !== null && typeof n.kolumn === 'string' && (n.riktning === 'stigande' || n.riktning === 'fallande'),
      )
      if (nivaer.length > 0) sorteringar.push({ id: typeof x.id === 'string' ? x.id : nyttId(), namn: x.namn, nivaer })
    }
  }
  const filter: Snabbfilter[] = []
  if (Array.isArray(d.filter)) {
    for (const x of d.filter as Partial<Snabbfilter>[]) {
      if (typeof x !== 'object' || x === null || typeof x.namn !== 'string' || !Array.isArray(x.regler)) continue
      const regler = x.regler.filter(
        (r): r is Snabbfilter['regler'][number] => typeof r === 'object' && r !== null && typeof r.kolumn === 'string' && typeof r.operator === 'string',
      )
      if (regler.length === 0) continue
      const post: Snabbfilter = { id: typeof x.id === 'string' ? x.id : nyttId(), namn: x.namn, koppling: x.koppling === 'nagon' ? 'nagon' : 'alla', regler }
      if (x.inverterat === true) post.inverterat = true
      filter.push(post)
    }
  }
  return { rader, kolumner, platser, grupper, namn, namnbyten, verktyg, sorteringar, filter }
}

/** Texten som sparas till fil. */
export function minnesfilstext(): string {
  const fil: Minnesfil = { format: 'csv-verkstan-minne', version: MINNESVERSION, minne: minnet.value }
  return JSON.stringify(fil, null, 2)
}

/** Läser en sparad fil. `null` om den inte är en minnesfil. */
export function tolkaMinnesfil(text: string): Minne | null {
  try {
    const data = JSON.parse(text) as Partial<Minnesfil>
    if (data?.format !== 'csv-verkstan-minne') return null
    return tolkaMinne(data.minne)
  } catch {
    return null
  }
}

function nyttId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/* ---------- Ändringar ---------- */

/** Jämförelsen struntar i skiftläge och blanksteg: `TestUser ` är `testuser`. */
export function normalisera(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

function radnyckel(varden: { namn: string; varde: string }[]): string {
  return varden
    .map((v) => `${normalisera(v.namn)}=${normalisera(v.varde)}`)
    .sort()
    .join('\u0000')
}

/**
 * Lägger in rader. Varje rad är de valda kolumnernas namn och värden.
 * Dubbletter — samma värden under samma namn — slås ihop. Returnerar
 * hur många som var nya.
 */
export function laggTillRadminnen(rader: { namn: string; varde: string }[][], alla = false): number {
  const finns = new Set(minnet.value.rader.map((r) => radnyckel(r.varden)))
  const nya: Radminne[] = []
  for (const varden of rader) {
    // Tomma värden bort, och samma par bara en gång: en sammanslagen fil kan
    // ha två kolumner som heter likadant så när som på skiftläget.
    const rena: { namn: string; varde: string }[] = []
    const seddaPar = new Set<string>()
    for (const v of varden) {
      if (v.varde.trim() === '') continue
      const nyckel = `${normalisera(v.namn)}=${normalisera(v.varde)}`
      if (seddaPar.has(nyckel)) continue
      seddaPar.add(nyckel)
      rena.push(v)
    }
    if (rena.length === 0) continue
    const nyckel = radnyckel(rena)
    if (finns.has(nyckel)) continue
    finns.add(nyckel)
    nya.push(alla ? { id: nyttId(), varden: rena, alla: true } : { id: nyttId(), varden: rena })
  }
  if (nya.length > 0) {
    minnet.value = { ...minnet.value, rader: [...minnet.value.rader, ...nya] }
    skriv()
  }
  return nya.length
}

/** Lägger in ett kolumnnamn, med prov om ett togs. Falskt om namnet redan fanns. */
export function laggTillKolumnminne(namn: string, prov?: Kolumnprov, fil?: string[]): boolean {
  const n = normalisera(namn)
  if (n === '' || minnet.value.kolumner.some((k) => normalisera(k.namn) === n)) return false
  const post: Kolumnminne = { id: nyttId(), namn: namn.trim() }
  if (prov) post.prov = prov
  if (fil && fil.length > 0) post.fil = fil
  minnet.value = { ...minnet.value, kolumner: [...minnet.value.kolumner, post] }
  skriv()
  return true
}

/** Tar ett prov på en kolumn: typen och upp till femtio olika värden. */
export function taProv(col: Column): Kolumnprov {
  const varden: string[] = []
  const sedda = new Set<string>()
  for (const v of col.dict) {
    const n = normalisera(v)
    if (n === '' || sedda.has(n)) continue
    sedda.add(n)
    varden.push(n)
    if (varden.length >= PROVTAK) break
  }
  return { typ: col.type, varden }
}

const PROVTAK = 50
/** Andel av filens kolumnvärden som måste finnas i provet för att innehållet ska räknas som likt. */
const PROVANDEL = 0.1

/** Platsen för en kolumn. Samma namn på samma plats läggs inte in två gånger. */
export function laggTillPlatsminne(namn: string, plats: number): boolean {
  const n = normalisera(namn)
  if (n === '' || plats < 1) return false
  if (minnet.value.platser.some((p) => normalisera(p.namn) === n && p.plats === plats)) return false
  minnet.value = { ...minnet.value, platser: [...minnet.value.platser, { id: nyttId(), namn: namn.trim(), plats }] }
  skriv()
  return true
}

/** Kolumner som ska ligga intill varandra. */
export function laggTillGruppminne(namn: string[]): boolean {
  const rena = namn.map((x) => x.trim()).filter((x) => x !== '')
  if (rena.length < 2) return false
  const nyckel = rena.map(normalisera).join('\u0000')
  if (minnet.value.grupper.some((g) => g.namn.map(normalisera).join('\u0000') === nyckel)) return false
  minnet.value = { ...minnet.value, grupper: [...minnet.value.grupper, { id: nyttId(), namn: rena }] }
  skriv()
  return true
}

/** Skriver om en post. Tomma värden rensas bort; blir inget kvar tas posten bort. */
export function uppdateraRadminne(id: string, varden: { namn: string; varde: string }[], alla?: boolean): void {
  const sedda = new Set<string>()
  const rena = varden
    .map((v) => ({ namn: v.namn.trim(), varde: v.varde.trim() }))
    .filter((v) => {
      if (v.namn === '' || v.varde === '') return false
      const nyckel = `${normalisera(v.namn)}=${normalisera(v.varde)}`
      if (sedda.has(nyckel)) return false
      sedda.add(nyckel)
      return true
    })
  if (rena.length === 0) {
    taBortRadminne(id)
    return
  }
  minnet.value = {
    ...minnet.value,
    rader: minnet.value.rader.map((r) => {
      if (r.id !== id) return r
      const ny: Radminne = { ...r, varden: rena }
      if (alla === undefined ? r.alla : alla) ny.alla = true
      else delete ny.alla
      return ny
    }),
  }
  skriv()
}

/** Skriver om en kolumnpost. Tomt namn tar bort den. */
export function uppdateraKolumnminne(id: string, delta: Partial<Omit<Kolumnminne, 'id'>>): void {
  if (delta.namn !== undefined && delta.namn.trim() === '') {
    taBortKolumnminne(id)
    return
  }
  minnet.value = {
    ...minnet.value,
    kolumner: minnet.value.kolumner.map((k) =>
      k.id === id ? { ...k, ...delta, ...(delta.namn !== undefined ? { namn: delta.namn.trim() } : {}) } : k,
    ),
  }
  skriv()
}

export function uppdateraPlatsminne(id: string, delta: Partial<Omit<Platsminne, 'id'>>): void {
  if (delta.namn !== undefined && delta.namn.trim() === '') {
    taBortPlatsminne(id)
    return
  }
  minnet.value = {
    ...minnet.value,
    platser: minnet.value.platser.map((p) =>
      p.id === id ? { ...p, ...delta, ...(delta.namn !== undefined ? { namn: delta.namn.trim() } : {}) } : p,
    ),
  }
  skriv()
}

export function uppdateraGruppminne(id: string, namn: string[]): void {
  const rena = namn.map((x) => x.trim()).filter((x) => x !== '')
  if (rena.length < 2) {
    taBortGruppminne(id)
    return
  }
  minnet.value = { ...minnet.value, grupper: minnet.value.grupper.map((g) => (g.id === id ? { ...g, namn: rena } : g)) }
  skriv()
}

/**
 * Säger att två namn betyder samma kolumn. Finns ett av dem i en grupp redan
 * växer den gruppen; annars blir det en ny. Falskt om inget ändrades.
 */
export function laggTillNamnvariant(namn: string, annat: string): boolean {
  const a = namn.trim()
  const b = annat.trim()
  if (a === '' || b === '' || normalisera(a) === normalisera(b)) return false
  const har = (g: Namngrupp, n: string) => g.varianter.some((v) => normalisera(v) === normalisera(n))
  const grupp = minnet.value.namn.find((g) => har(g, a) || har(g, b))
  if (grupp) {
    if (har(grupp, a) && har(grupp, b)) return false
    const nya = [...grupp.varianter, ...(har(grupp, a) ? [] : [a]), ...(har(grupp, b) ? [] : [b])]
    minnet.value = { ...minnet.value, namn: minnet.value.namn.map((g) => (g.id === grupp.id ? { ...g, varianter: nya } : g)) }
  } else {
    minnet.value = { ...minnet.value, namn: [...minnet.value.namn, { id: nyttId(), varianter: [a, b] }] }
  }
  skriv()
  return true
}

export function uppdateraNamngrupp(id: string, varianter: string[]): void {
  const rena = varianter.map((x) => x.trim()).filter((x) => x !== '')
  if (rena.length < 2) {
    taBortNamngrupp(id)
    return
  }
  minnet.value = { ...minnet.value, namn: minnet.value.namn.map((g) => (g.id === id ? { ...g, varianter: rena } : g)) }
  skriv()
}

export function taBortNamngrupp(id: string): void {
  minnet.value = { ...minnet.value, namn: minnet.value.namn.filter((g) => g.id !== id) }
  skriv()
}

/**
 * Ett namnbyte: de här namnen ska bli `till`. Finns redan ett byte till samma
 * namn växer det med de nya gamla namnen. Falskt om inget ändrades.
 */
export function laggTillNamnbyte(fran: string[], till: string, lage: Namnbyte['lage'] = 'auto'): boolean {
  const nytt = till.trim()
  if (nytt === '') return false
  const rena = unikaNamn(fran).filter((n) => normalisera(n) !== normalisera(nytt))
  if (rena.length === 0) return false
  const finns = minnet.value.namnbyten.find((b) => normalisera(b.till) === normalisera(nytt))
  if (finns) {
    const har = new Set(finns.fran.map(normalisera))
    const nya = rena.filter((n) => !har.has(normalisera(n)))
    if (nya.length === 0) return false
    minnet.value = { ...minnet.value, namnbyten: minnet.value.namnbyten.map((b) => (b.id === finns.id ? { ...b, fran: [...b.fran, ...nya] } : b)) }
  } else {
    minnet.value = { ...minnet.value, namnbyten: [...minnet.value.namnbyten, { id: nyttId(), fran: rena, till: nytt, lage }] }
  }
  skriv()
  return true
}

/** Skriver om ett namnbyte. Utan gamla namn eller utan nytt namn tas det bort. */
export function uppdateraNamnbyte(id: string, delta: Partial<Omit<Namnbyte, 'id'>>): void {
  const gammal = minnet.value.namnbyten.find((b) => b.id === id)
  if (!gammal) return
  const till = (delta.till ?? gammal.till).trim()
  const fran = unikaNamn(delta.fran ?? gammal.fran).filter((n) => normalisera(n) !== normalisera(till))
  if (till === '' || fran.length === 0) {
    taBortNamnbyte(id)
    return
  }
  minnet.value = { ...minnet.value, namnbyten: minnet.value.namnbyten.map((b) => (b.id === id ? { ...b, fran, till, lage: delta.lage ?? b.lage } : b)) }
  skriv()
}

export function taBortNamnbyte(id: string): void {
  minnet.value = { ...minnet.value, namnbyten: minnet.value.namnbyten.filter((b) => b.id !== id) }
  skriv()
}

/** Namnen trimmade, utan tomma och utan dubbletter (skiftläge och blanksteg räknas inte). */
function unikaNamn(namn: string[]): string[] {
  const ut: string[] = []
  const sedda = new Set<string>()
  for (const n of namn) {
    const x = n.trim()
    if (x === '' || sedda.has(normalisera(x))) continue
    sedda.add(normalisera(x))
    ut.push(x)
  }
  return ut
}

/** En verktygsregel. Samma steg två gånger läggs inte in. */
export function laggTillVerktygsregel(steg: Profilsteg, lage: Verktygsregel['lage'] = 'foresla', allaAvTyp?: ColumnType): boolean {
  const nyckel = JSON.stringify(steg)
  if (minnet.value.verktyg.some((v) => JSON.stringify(v.steg) === nyckel && v.allaAvTyp === allaAvTyp)) return false
  const regel: Verktygsregel = { id: nyttId(), steg, lage }
  if (allaAvTyp) regel.allaAvTyp = allaAvTyp
  minnet.value = { ...minnet.value, verktyg: [...minnet.value.verktyg, regel] }
  skriv()
  return true
}

export function uppdateraVerktygsregel(id: string, delta: Partial<Omit<Verktygsregel, 'id'>>): void {
  minnet.value = {
    ...minnet.value,
    verktyg: minnet.value.verktyg.map((v) => {
      if (v.id !== id) return v
      const ny = { ...v, ...delta }
      if (ny.allaAvTyp === undefined) delete ny.allaAvTyp
      return ny
    }),
  }
  skriv()
}

export function taBortVerktygsregel(id: string): void {
  minnet.value = { ...minnet.value, verktyg: minnet.value.verktyg.filter((v) => v.id !== id) }
  skriv()
}

export function taBortPlatsminne(id: string): void {
  minnet.value = { ...minnet.value, platser: minnet.value.platser.filter((p) => p.id !== id) }
  skriv()
}

export function taBortGruppminne(id: string): void {
  minnet.value = { ...minnet.value, grupper: minnet.value.grupper.filter((g) => g.id !== id) }
  skriv()
}

export function taBortRadminne(id: string): void {
  minnet.value = { ...minnet.value, rader: minnet.value.rader.filter((r) => r.id !== id) }
  skriv()
}

export function taBortKolumnminne(id: string): void {
  minnet.value = { ...minnet.value, kolumner: minnet.value.kolumner.filter((k) => k.id !== id) }
  skriv()
}

/** Lägger till det en fil innehåller. Inget skrivs över; dubbletter slås ihop. */
export function laggTillMinne(annat: Minne): { rader: number; kolumner: number; platser: number; grupper: number; namn: number; verktyg: number; snabb: number } {
  const rader = laggTillRadminnen(annat.rader.map((r) => r.varden))
  let kolumner = 0
  for (const k of annat.kolumner) {
    if (!laggTillKolumnminne(k.namn, k.prov, k.fil)) continue
    kolumner += 1
    const ny = minnet.value.kolumner[minnet.value.kolumner.length - 1]!
    if (k.exakt || k.kravProv || k.kravFil || k.fil) uppdateraKolumnminne(ny.id, { exakt: k.exakt, kravProv: k.kravProv, kravFil: k.kravFil, fil: k.fil })
  }
  let platser = 0
  for (const p of annat.platser) if (laggTillPlatsminne(p.namn, p.plats)) platser += 1
  let grupper = 0
  for (const g of annat.grupper) if (laggTillGruppminne(g.namn)) grupper += 1
  let namn = 0
  for (const g of annat.namn) for (const v of g.varianter.slice(1)) if (laggTillNamnvariant(g.varianter[0]!, v)) namn += 1
  for (const b of annat.namnbyten) if (laggTillNamnbyte(b.fran, b.till, b.lage)) namn += 1
  let verktyg = 0
  for (const v of annat.verktyg) if (laggTillVerktygsregel(v.steg, v.lage, v.allaAvTyp)) verktyg += 1
  let snabb = 0
  for (const x of annat.sorteringar) if (sparaSortering(x.namn, x.nivaer)) snabb += 1
  for (const x of annat.filter) if (sparaFilter(x.namn, x)) snabb += 1
  return { rader, kolumner, platser, grupper, namn, verktyg, snabb }
}

/** Tömmer Minnet. För *Börja om*. */
export function glomMinnet(): void {
  minnet.value = TOMT_MINNE
  skriv()
}

/* ---------- Snabbsortering och snabbfilter ---------- */

/** Sparar en sortering under ett namn, med kolumnnamn. Samma nivåer två gånger läggs inte in. */
export function sparaSortering(namn: string, nivaer: Snabbsortering['nivaer']): boolean {
  if (nivaer.length === 0) return false
  const nyckel = JSON.stringify(nivaer)
  if (minnet.value.sorteringar.some((x) => JSON.stringify(x.nivaer) === nyckel)) return false
  const post: Snabbsortering = { id: nyttId(), namn: namn.trim() || nivaer.map((n) => n.kolumn).join(', '), nivaer: nivaer.map((n) => ({ ...n })) }
  minnet.value = { ...minnet.value, sorteringar: [...minnet.value.sorteringar, post] }
  skriv()
  return true
}

/** Nivåerna i en fil som namn, för att sparas. */
export function sorteringSomNamn(frame: Frame, nivaer: readonly Sorteringsniva[]): Snabbsortering['nivaer'] {
  const ut: Snabbsortering['nivaer'] = []
  for (const n of nivaer) {
    const col = frame.columns.find((c) => c.id === n.colId)
    if (!col) continue
    const niva: Snabbsortering['nivaer'][number] = { kolumn: col.name, riktning: n.riktning }
    if (n.grund) niva.grund = n.grund
    ut.push(niva)
  }
  return ut
}

/** Den sparade sorteringen översatt till filens kolumner, eller `null` om någon kolumn saknas. */
export function sorteringFor(frame: Frame, snabb: Snabbsortering, minne: Minne = minnet.value): Sorteringsniva[] | null {
  const ut: Sorteringsniva[] = []
  for (const n of snabb.nivaer) {
    const col = kolumnMedNamn(frame, n.kolumn, false, minne)
    if (!col) return null
    const niva: Sorteringsniva = { colId: col.id, riktning: n.riktning }
    if (n.grund) niva.grund = n.grund
    ut.push(niva)
  }
  return ut
}

export function taBortSortering(id: string): void {
  minnet.value = { ...minnet.value, sorteringar: minnet.value.sorteringar.filter((x) => x.id !== id) }
  skriv()
}

export function sparaFilter(namn: string, filter: Omit<Snabbfilter, 'id' | 'namn'>): boolean {
  if (filter.regler.length === 0) return false
  const nyckel = JSON.stringify([filter.koppling, filter.inverterat === true, filter.regler])
  if (minnet.value.filter.some((x) => JSON.stringify([x.koppling, x.inverterat === true, x.regler]) === nyckel)) return false
  const post: Snabbfilter = { id: nyttId(), namn: namn.trim() || filter.regler.map((r) => r.kolumn).join(', '), koppling: filter.koppling, regler: filter.regler.map((r) => ({ ...r })) }
  if (filter.inverterat) post.inverterat = true
  minnet.value = { ...minnet.value, filter: [...minnet.value.filter, post] }
  skriv()
  return true
}

/** Filtret i en fil med kolumnnamn, för att sparas. Avslagna regler och regler utan kolumn utelämnas. */
export function filterSomNamn(frame: Frame, filter: Filter): Omit<Snabbfilter, 'id' | 'namn'> {
  const regler: Snabbfilter['regler'] = []
  for (const r of filter.regler) {
    if (r.av) continue
    const col = frame.columns.find((c) => c.id === r.colId)
    if (!col) continue
    const regel: Snabbfilter['regler'][number] = { kolumn: col.name, operator: r.operator, varde: r.varde }
    if (r.varde2 !== undefined) regel.varde2 = r.varde2
    if (r.varden !== undefined) regel.varden = [...r.varden]
    if (r.versalkanslig) regel.versalkanslig = true
    regler.push(regel)
  }
  const ut: Omit<Snabbfilter, 'id' | 'namn'> = { koppling: filter.koppling, regler }
  if (filter.inverterat) ut.inverterat = true
  return ut
}

/** Det sparade filtret översatt till filens kolumner, eller `null` om någon kolumn saknas. */
export function filterFor(frame: Frame, snabb: Snabbfilter, minne: Minne = minnet.value): Filter | null {
  const regler: Filterregel[] = []
  for (const r of snabb.regler) {
    const col = kolumnMedNamn(frame, r.kolumn, false, minne)
    if (!col) return null
    const regel: Filterregel = { id: nyRegelId(), colId: col.id, operator: r.operator, varde: r.varde }
    if (r.varde2 !== undefined) regel.varde2 = r.varde2
    if (r.varden !== undefined) regel.varden = [...r.varden]
    if (r.versalkanslig) regel.versalkanslig = true
    regler.push(regel)
  }
  const ut: Filter = { regler, koppling: snabb.koppling }
  if (snabb.inverterat) ut.inverterat = true
  return ut
}

export function taBortFilter(id: string): void {
  minnet.value = { ...minnet.value, filter: minnet.value.filter.filter((x) => x.id !== id) }
  skriv()
}

/* ---------- Matchning ---------- */

export interface Minnestraff {
  /** Fysiska radindex som matchar, med de poster som träffade. */
  rader: Map<number, Radminne[]>
  /** Kolumner i filen som står i Minnet. */
  kolumner: Column[]
  /** Kolumnernas ordning som Minnet vill ha den, eller `null` när den redan stämmer. */
  ordning: ColumnId[] | null
  /** Vad i ordningen som skiljer, för kortets text. */
  ordningstext: string[]
  /** Verktygsreglerna vars kolumner finns i filen, med stegen översatta till filens namn. */
  verktyg: { regel: Verktygsregel; steg: Profilsteg }[]
  /** Namnbytena som har sin kolumn i filen, och kolumnen som ska byta namn. */
  namnbyten: { regel: Namnbyte; kolumn: Column }[]
  /** Posterna i Minnet som träffade något, för listan. */
  traffadePoster: Set<string>
}

/**
 * Steget med filens egna kolumnnamn, via namnvarianterna. `null` om någon
 * kolumn saknas. Bara fälten `kolumn` och `kolumner` bär namn.
 */
export function oversattSteg(frame: Frame, steg: Profilsteg, minne: Minne = minnet.value): Profilsteg | null {
  const namnFor = (n: string) => kolumnMedNamn(frame, n, false, minne)?.name
  for (const n of stegetsKolumner(steg)) if (namnFor(n) === undefined) return null
  const kopia = { ...steg } as Profilsteg & { kolumn?: string | string[]; kolumner?: string[] }
  if ('kolumner' in kopia && Array.isArray(kopia.kolumner)) kopia.kolumner = kopia.kolumner.map((n) => namnFor(n)!)
  if ('kolumn' in kopia && kopia.kolumn !== undefined)
    kopia.kolumn = Array.isArray(kopia.kolumn) ? kopia.kolumn.map((n) => namnFor(n)!) : namnFor(kopia.kolumn)!
  return kopia as Profilsteg
}

/**
 * Andelen av namnen som finns i filen, via namnvarianterna. Fingeravtrycket
 * för *samma sorts import*: en ensam kolumn som heter Namn finns överallt,
 * men åtta av tio kolumnnamn pekar ut en bestämd export.
 */
export function filandel(frame: Frame, fil: string[], minne: Minne = minnet.value): number {
  if (fil.length === 0) return 0
  let n = 0
  for (const namn of fil) if (kolumnMedNamn(frame, namn, false, minne)) n += 1
  return n / fil.length
}

export function filStammer(frame: Frame, fil: string[], minne: Minne = minnet.value): boolean {
  return filandel(frame, fil, minne) >= FILANDEL
}

/** Filens kolumnnamn, som fingeravtryck att spara. */
export function filprofil(frame: Frame): string[] {
  return frame.columns.map((c) => c.name)
}

/**
 * Steget riktat mot alla kolumner av en typ i filen. `null` när filen inte
 * har någon sådan. Bara steg vars kolumnfält tar flera namn.
 */
export function stegForTyp(frame: Frame, steg: Profilsteg, typ: ColumnType): Profilsteg | null {
  const namn = frame.columns.filter((c) => c.type === typ).map((c) => c.name)
  if (namn.length === 0) return null
  switch (steg.typ) {
    case 'stada':
      return { ...steg, kolumner: namn }
    case 'datum':
    case 'tal':
    case 'telefon':
    case 'ersatt':
      return { ...steg, kolumn: namn }
    default:
      return null
  }
}

const TOM_TRAFF: Minnestraff = { rader: new Map(), kolumner: [], ordning: null, ordningstext: [], verktyg: [], namnbyten: [], traffadePoster: new Set() }

/**
 * Namnet och alla namn Minnet säger betyder samma kolumn: namngrupperna, och
 * namnbytena (det gamla och det nya namnet är samma kolumn, före och efter).
 */
export function varianterFor(minne: Minne, namn: string): string[] {
  const n = normalisera(namn)
  const ut = [namn]
  const sedda = new Set([n])
  const lagg = (v: string) => {
    if (sedda.has(normalisera(v))) return
    sedda.add(normalisera(v))
    ut.push(v)
  }
  const grupp = minne.namn.find((g) => g.varianter.some((v) => normalisera(v) === n))
  if (grupp) for (const v of grupp.varianter) lagg(v)
  for (const b of minne.namnbyten) {
    const alla = [...b.fran, b.till]
    if (alla.some((v) => normalisera(v) === n)) for (const v of alla) lagg(v)
  }
  return ut
}

/**
 * Namnbytena som har något att göra i filen: en kolumn heter ett av de gamla
 * namnen, och inget annat heter redan det nya. Namnen jämförs direkt, inte
 * via varianterna — annars hade det nya namnet pekat tillbaka på sig självt.
 */
export function namnbytenFor(frame: Frame, minne: Minne = minnet.value): { regel: Namnbyte; kolumn: Column }[] {
  const ut: { regel: Namnbyte; kolumn: Column }[] = []
  const tagna = new Set<Column>()
  for (const regel of minne.namnbyten) {
    const till = normalisera(regel.till)
    if (frame.columns.some((c) => normalisera(c.name) === till)) continue
    const gamla = new Set(regel.fran.map(normalisera))
    const kolumn = frame.columns.find((c) => !tagna.has(c) && gamla.has(normalisera(c.name)))
    if (!kolumn) continue
    tagna.add(kolumn)
    ut.push({ regel, kolumn })
  }
  return ut
}

/** Kolumnen i filen som heter så, eller som heter något Minnet vet är samma sak. */
export function kolumnMedNamn(frame: Frame, namn: string, exakt = false, minne: Minne = minnet.value): Column | undefined {
  for (const v of varianterFor(minne, namn)) {
    const col = exakt ? frame.columns.find((c) => c.name === v) : frame.columns.find((c) => normalisera(c.name) === normalisera(v))
    if (col) return col
  }
  return undefined
}

/** Namnen Minnet nämner som inte finns i filen, inte ens under en variant. */
export function saknadeNamn(frame: Frame, minne: Minne = minnet.value): string[] {
  const namn = new Set<string>()
  for (const r of minne.rader) for (const v of r.varden) namn.add(v.namn)
  for (const k of minne.kolumner) namn.add(k.namn)
  for (const p of minne.platser) namn.add(p.namn)
  for (const g of minne.grupper) for (const n of g.namn) namn.add(n)
  for (const v of minne.verktyg) for (const n of stegetsKolumner(v.steg)) namn.add(n)
  const ut: string[] = []
  const sedda = new Set<string>()
  for (const n of namn) {
    if (sedda.has(normalisera(n))) continue
    sedda.add(normalisera(n))
    if (!kolumnMedNamn(frame, n, false, minne)) ut.push(n)
  }
  return ut
}

/** Den utökade kontrollen: samma typ, och minst en tiondel av filens värden finns i provet. */
export function provStammer(col: Column, prov: Kolumnprov): boolean {
  if (prov.typ !== col.type && !(prov.typ === 'text' || col.type === 'text')) return false
  if (prov.varden.length === 0) return true
  const provet = new Set(prov.varden)
  let olika = 0
  let traffar = 0
  for (const v of col.dict) {
    const n = normalisera(v)
    if (n === '') continue
    olika += 1
    if (provet.has(n)) traffar += 1
  }
  return olika === 0 ? false : traffar / olika >= PROVANDEL
}

/**
 * Ordningen Minnet vill ha: först grupperna (medlemmarna samlas intill den
 * första som finns i filen), sedan platserna (plats 1 före plats 2, och vid
 * samma plats den post som lades in först). Ingen kolumn försvinner.
 */
function onskadOrdning(frame: Frame, minne: Minne, traffade: Set<string>): { ordning: ColumnId[] | null; text: string[] } {
  const text: string[] = []
  let ordning = frame.columns.map((c) => c.id)
  const idFor = (namn: string) => kolumnMedNamn(frame, namn, false, minne)?.id

  for (const g of minne.grupper) {
    const medlemmar = g.namn.map(idFor).filter((id): id is ColumnId => id !== undefined)
    if (medlemmar.length < 2) continue
    traffade.add(g.id)
    const ankare = ordning.find((id) => medlemmar.includes(id))!
    const utan = ordning.filter((id) => id === ankare || !medlemmar.includes(id))
    const vid = utan.indexOf(ankare)
    ordning = [...utan.slice(0, vid), ...medlemmar, ...utan.slice(vid + 1)]
    text.push(g.namn.join(' + '))
  }

  const platser = [...minne.platser].sort((a, b) => a.plats - b.plats)
  const tagna = new Set<ColumnId>()
  for (const p of platser) {
    const id = idFor(p.namn)
    if (id === undefined || tagna.has(id)) continue
    traffade.add(p.id)
    tagna.add(id)
    const utan = ordning.filter((x) => x !== id)
    const vid = Math.min(p.plats - 1, utan.length)
    ordning = [...utan.slice(0, vid), id, ...utan.slice(vid)]
    text.push(`${p.namn} → ${p.plats}`)
  }

  const samma = ordning.every((id, i) => frame.columns[i]!.id === id)
  return { ordning: samma ? null : ordning, text: samma ? [] : text }
}

/**
 * Vad i filen som Minnet känner igen.
 *
 * En rad räknas som samma när *något* av postens värden stämmer under sitt
 * kolumnnamn (Tim, 2026-12-26). Varje värde slås upp i en mängd per kolumn,
 * så kostnaden är en passage över raderna och inte en per post.
 */
export function matchaMinne(frame: Frame, minne: Minne = minnet.value): Minnestraff {
  if (
    minne.rader.length === 0 &&
    minne.kolumner.length === 0 &&
    minne.platser.length === 0 &&
    minne.grupper.length === 0 &&
    minne.verktyg.length === 0 &&
    minne.namnbyten.length === 0
  )
    return TOM_TRAFF
  const traffadePoster = new Set<string>()

  const namnbyten = namnbytenFor(frame, minne)
  for (const b of namnbyten) traffadePoster.add(b.regel.id)

  const verktyg: { regel: Verktygsregel; steg: Profilsteg }[] = []
  for (const regel of minne.verktyg) {
    const steg = regel.allaAvTyp ? stegForTyp(frame, regel.steg, regel.allaAvTyp) : oversattSteg(frame, regel.steg, minne)
    if (!steg) continue
    verktyg.push({ regel, steg })
    traffadePoster.add(regel.id)
  }

  const kolumner: Column[] = []
  for (const k of minne.kolumner) {
    const col = kolumnMedNamn(frame, k.namn, k.exakt, minne)
    if (!col || kolumner.includes(col)) continue
    if (k.kravProv && k.prov && !provStammer(col, k.prov)) continue
    if (k.kravFil && k.fil && !filStammer(frame, k.fil, minne)) continue
    kolumner.push(col)
    traffadePoster.add(k.id)
  }
  const { ordning, text: ordningstext } = onskadOrdning(frame, minne, traffadePoster)

  // Per kolumn: normaliserat värde → posterna som nämner det.
  const uppslag = new Map<Column, Map<string, Radminne[]>>()
  for (const post of minne.rader) {
    for (const v of post.varden) {
      const col = kolumnMedNamn(frame, v.namn, false, minne)
      if (!col) continue
      let m = uppslag.get(col)
      if (!m) uppslag.set(col, (m = new Map()))
      const nyckel = normalisera(v.varde)
      const lista = m.get(nyckel)
      if (lista) lista.push(post)
      else m.set(nyckel, [post])
    }
  }

  const rader = new Map<number, Radminne[]>()
  if (uppslag.size > 0) {
    // Per post: hur många av dess värden som står under sin kolumn på raden.
    // *Något av* räcker med ett; *alla* kräver lika många som posten har värden.
    const kravFor = new Map<Radminne, number>()
    for (const post of minne.rader) kravFor.set(post, post.alla ? post.varden.length : 1)
    for (let rad = 0; rad < frame.rowCount; rad++) {
      const antal = new Map<Radminne, number>()
      for (const [col, m] of uppslag) {
        const poster = m.get(normalisera(getCell(col, rad)))
        if (!poster) continue
        for (const p of poster) antal.set(p, (antal.get(p) ?? 0) + 1)
      }
      for (const [p, n] of antal) {
        if (n < kravFor.get(p)!) continue
        const lista = rader.get(rad)
        if (lista) lista.push(p)
        else rader.set(rad, [p])
        traffadePoster.add(p.id)
      }
    }
  }
  return { rader, kolumner, ordning, ordningstext, verktyg, namnbyten, traffadePoster }
}

let cache: { frame: Frame; rev: number; minne: Minne; traff: Minnestraff } | null = null

/** `matchaMinne` med minne per omritning: samma fil, samma ändring, samma Minne. */
export function minnestraffFor(frame: Frame, rev: number): Minnestraff {
  const minne = minnet.value
  if (cache && cache.frame === frame && cache.rev === rev && cache.minne === minne) return cache.traff
  const traff = matchaMinne(frame, minne)
  cache = { frame, rev, minne, traff }
  return traff
}
