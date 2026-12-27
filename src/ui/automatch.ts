import type { Column } from '../core/types.js'
import { getCell } from '../core/frame/column.js'

/** Så många rader som jämförs per kolumn. Räcker för att se om två kolumner bär samma värden. */
const PROVRADER = 200

/**
 * Automatchning av kolumner mellan två filer: innehåll först, namn sedan.
 *
 * Rubriker ljuger, men värdena gör det sällan: har `mail` och `Email` samma
 * adresser på en tredjedel av raderna är det samma sak, vad de än heter. Ett
 * par godtas när tillräckligt många *olika* värden är gemensamma — annars
 * skulle `Enabled` (True/False) matcha vilken ja/nej-kolumn som helst.
 * Namnlikhet är reserven, för kolumner med värden som inte går att jämföra
 * (tomma, eller unika per fil).
 *
 * Girigt: bästa paret först, och varje kolumn bara en gång. Ren funktion
 * utan tillstånd, så att den går att testa och köra om.
 */
export interface Automatchpar {
  /** Index i `a` respektive `b`. */
  a: number
  b: number
  /** Varför: 'innehall' eller 'namn'. */
  grund: 'innehall' | 'namn'
}

export function automatcha(
  a: readonly { col: Column; rader: ArrayLike<number> }[],
  b: readonly { col: Column; rader: ArrayLike<number> }[],
): Automatchpar[] {
  const vardenA = a.map((x) => vardemangd(x.col, x.rader))
  const vardenB = b.map((x) => vardemangd(x.col, x.rader))
  const kandidater: { a: number; b: number; poang: number; grund: Automatchpar['grund'] }[] = []
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const inne = overlapp(vardenA[i]!, vardenB[j]!)
      if (inne >= 0.34) kandidater.push({ a: i, b: j, poang: 1 + inne, grund: 'innehall' })
      else if (namnLika(a[i]!.col.name, b[j]!.col.name)) kandidater.push({ a: i, b: j, poang: 0.5, grund: 'namn' })
    }
  }
  kandidater.sort((x, y) => y.poang - x.poang)
  const tagnaA = new Set<number>()
  const tagnaB = new Set<number>()
  const ut: Automatchpar[] = []
  for (const k of kandidater) {
    if (tagnaA.has(k.a) || tagnaB.has(k.b)) continue
    tagnaA.add(k.a)
    tagnaB.add(k.b)
    ut.push({ a: k.a, b: k.b, grund: k.grund })
  }
  return ut
}

function vardemangd(col: Column, rader: ArrayLike<number>): Set<string> {
  const ut = new Set<string>()
  const n = Math.min(PROVRADER, rader.length)
  for (let i = 0; i < n; i++) {
    const v = getCell(col, rader[i]!).trim().toLowerCase()
    if (v !== '') ut.add(v)
  }
  return ut
}

/** Andel gemensamma olika värden av den mindre mängden; minst tre gemensamma krävs. */
function overlapp(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let lika = 0
  for (const v of a) if (b.has(v)) lika++
  if (lika < 3) return 0
  // Kolumner med få olika värden (ja/nej, avdelning) säger för lite.
  if (Math.min(a.size, b.size) < 5) return 0
  return lika / Math.min(a.size, b.size)
}

/** Samma namn bortsett från skiftläge, skiljetecken och vanliga prefix/suffix. */
export function namnLika(x: string, y: string): boolean {
  const nx = normaliseraNamn(x)
  const ny = normaliseraNamn(y)
  if (nx === '' || ny === '') return false
  if (nx === ny) return true
  const synonymer = [
    ['email', 'epost', 'mail', 'mejl', 'emailaddress', 'epostadress'],
    ['username', 'anvandarnamn', 'user', 'login', 'inloggning', 'samaccountname', 'konto'],
    ['firstname', 'givenname', 'fornamn', 'name', 'namn'],
    ['lastname', 'surname', 'efternamn', 'sn'],
    ['phone', 'telefon', 'tel', 'mobil', 'mobile', 'telefonnummer'],
    ['title', 'titel', 'befattning', 'jobtitle'],
    ['department', 'avdelning', 'enhet'],
    ['displayname', 'fullname', 'visningsnamn', 'heltnamn'],
    ['address', 'adress', 'gatuadress', 'streetaddress'],
  ]
  return synonymer.some((g) => g.includes(nx) && g.includes(ny))
}

function normaliseraNamn(s: string): string {
  return s
    .toLowerCase()
    .replace(/[åä]/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/[^a-z0-9]/g, '')
}
