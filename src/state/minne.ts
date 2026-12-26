import { signal } from '@preact/signals'
import type { Column, Frame } from '../core/types.js'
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

export const MINNESVERSION = 1

/** `aldrig` är *Fråga inte igen*: avstängt, och notisen föreslår inte heller. */
export type Minneslage = 'av' | 'pa' | 'aldrig'

/** En rad som ska bort: ett eller flera värden under sina kolumnnamn. */
export interface Radminne {
  id: string
  varden: { namn: string; varde: string }[]
}

/** En kolumn som ska bort, känd på sitt namn. */
export interface Kolumnminne {
  id: string
  namn: string
}

export interface Minne {
  rader: Radminne[]
  kolumner: Kolumnminne[]
}

export interface Minnesfil {
  format: 'csv-verkstan-minne'
  version: number
  minne: Minne
}

const NYCKEL = `${LAGRINGSPREFIX}.minne`
const LAGESNYCKEL = `${LAGRINGSPREFIX}.minne.lage`

export const minnet = signal<Minne>(las())
export const minneslage = signal<Minneslage>(lasLage())

/**
 * Det som väntar på att läggas in: raderna som just togs bort, eller
 * kolumnen. Panelen till höger läser härifrån. Sätts av notisens *Kom ihåg?*
 * och töms när panelen gjort sitt.
 */
export type Minnesforslag =
  | { typ: 'rader'; kolumner: string[]; rader: Record<string, string>[] }
  | { typ: 'kolumn'; namn: string }

export const minnesforslag = signal<Minnesforslag | null>(null)

/* ---------- Lagring ---------- */

function las(): Minne {
  try {
    const rått = localStorage.getItem(NYCKEL)
    if (rått === null) return { rader: [], kolumner: [] }
    return tolkaMinne(JSON.parse(rått)) ?? { rader: [], kolumner: [] }
  } catch {
    return { rader: [], kolumner: [] }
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
  const d = data as { rader?: unknown; kolumner?: unknown }
  const rader: Radminne[] = []
  if (Array.isArray(d.rader)) {
    for (const r of d.rader) {
      if (typeof r !== 'object' || r === null || !Array.isArray((r as Radminne).varden)) continue
      const varden = (r as Radminne).varden.filter(
        (v) => typeof v === 'object' && v !== null && typeof v.namn === 'string' && typeof v.varde === 'string',
      )
      if (varden.length > 0) rader.push({ id: typeof (r as Radminne).id === 'string' ? (r as Radminne).id : nyttId(), varden })
    }
  }
  const kolumner: Kolumnminne[] = []
  if (Array.isArray(d.kolumner)) {
    for (const k of d.kolumner) {
      if (typeof k === 'object' && k !== null && typeof (k as Kolumnminne).namn === 'string')
        kolumner.push({ id: typeof (k as Kolumnminne).id === 'string' ? (k as Kolumnminne).id : nyttId(), namn: (k as Kolumnminne).namn })
    }
  }
  return { rader, kolumner }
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
export function laggTillRadminnen(rader: { namn: string; varde: string }[][]): number {
  const finns = new Set(minnet.value.rader.map((r) => radnyckel(r.varden)))
  const nya: Radminne[] = []
  for (const varden of rader) {
    const rena = varden.filter((v) => v.varde.trim() !== '')
    if (rena.length === 0) continue
    const nyckel = radnyckel(rena)
    if (finns.has(nyckel)) continue
    finns.add(nyckel)
    nya.push({ id: nyttId(), varden: rena })
  }
  if (nya.length > 0) {
    minnet.value = { ...minnet.value, rader: [...minnet.value.rader, ...nya] }
    skriv()
  }
  return nya.length
}

/** Lägger in ett kolumnnamn. Falskt om det redan fanns. */
export function laggTillKolumnminne(namn: string): boolean {
  const n = normalisera(namn)
  if (n === '' || minnet.value.kolumner.some((k) => normalisera(k.namn) === n)) return false
  minnet.value = { ...minnet.value, kolumner: [...minnet.value.kolumner, { id: nyttId(), namn: namn.trim() }] }
  skriv()
  return true
}

/** Skriver om en post. Tomma värden rensas bort; blir inget kvar tas posten bort. */
export function uppdateraRadminne(id: string, varden: { namn: string; varde: string }[]): void {
  const rena = varden
    .map((v) => ({ namn: v.namn.trim(), varde: v.varde.trim() }))
    .filter((v) => v.namn !== '' && v.varde !== '')
  if (rena.length === 0) {
    taBortRadminne(id)
    return
  }
  minnet.value = { ...minnet.value, rader: minnet.value.rader.map((r) => (r.id === id ? { ...r, varden: rena } : r)) }
  skriv()
}

/** Döper om ett kolumnnamn i Minnet. Tomt namn tar bort posten. */
export function uppdateraKolumnminne(id: string, namn: string): void {
  const n = namn.trim()
  if (n === '') {
    taBortKolumnminne(id)
    return
  }
  minnet.value = { ...minnet.value, kolumner: minnet.value.kolumner.map((k) => (k.id === id ? { ...k, namn: n } : k)) }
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
export function laggTillMinne(annat: Minne): { rader: number; kolumner: number } {
  const rader = laggTillRadminnen(annat.rader.map((r) => r.varden))
  let kolumner = 0
  for (const k of annat.kolumner) if (laggTillKolumnminne(k.namn)) kolumner += 1
  return { rader, kolumner }
}

/** Tömmer Minnet. För *Börja om*. */
export function glomMinnet(): void {
  minnet.value = { rader: [], kolumner: [] }
  skriv()
}

/* ---------- Matchning ---------- */

export interface Minnestraff {
  /** Fysiska radindex som matchar, med de poster som träffade. */
  rader: Map<number, Radminne[]>
  /** Kolumner i filen som står i Minnet. */
  kolumner: Column[]
  /** Posterna i Minnet som träffade något, för listan. */
  traffadePoster: Set<string>
}

const TOM_TRAFF: Minnestraff = { rader: new Map(), kolumner: [], traffadePoster: new Set() }

function kolumnMedNamn(frame: Frame, namn: string): Column | undefined {
  const n = normalisera(namn)
  return frame.columns.find((c) => normalisera(c.name) === n)
}

/**
 * Vad i filen som Minnet känner igen.
 *
 * En rad räknas som samma när *något* av postens värden stämmer under sitt
 * kolumnnamn (Tim, 2026-12-26). Varje värde slås upp i en mängd per kolumn,
 * så kostnaden är en passage över raderna och inte en per post.
 */
export function matchaMinne(frame: Frame, minne: Minne = minnet.value): Minnestraff {
  if (minne.rader.length === 0 && minne.kolumner.length === 0) return TOM_TRAFF
  const traffadePoster = new Set<string>()

  const kolumner: Column[] = []
  for (const k of minne.kolumner) {
    const col = kolumnMedNamn(frame, k.namn)
    if (col && !kolumner.includes(col)) {
      kolumner.push(col)
      traffadePoster.add(k.id)
    }
  }

  // Per kolumn: normaliserat värde → posterna som nämner det.
  const uppslag = new Map<Column, Map<string, Radminne[]>>()
  for (const post of minne.rader) {
    for (const v of post.varden) {
      const col = kolumnMedNamn(frame, v.namn)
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
    for (let rad = 0; rad < frame.rowCount; rad++) {
      for (const [col, m] of uppslag) {
        const poster = m.get(normalisera(getCell(col, rad)))
        if (!poster) continue
        const lista = rader.get(rad)
        if (lista) for (const p of poster) if (!lista.includes(p)) lista.push(p)
        if (!lista) rader.set(rad, [...poster])
        for (const p of poster) traffadePoster.add(p.id)
      }
    }
  }
  return { rader, kolumner, traffadePoster }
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
