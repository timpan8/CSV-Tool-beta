import type { Column, ColumnId, Frame } from '../../core/types.js'
import { codeCounts, getCell } from '../../core/frame/column.js'

/**
 * Diskreta märken i rubrikerna: sådant man annars upptäcker först när man
 * råkar filtrera.
 *
 * Två slags märken, båda räknade på hela kolumnen och inte på vyn:
 *
 * - **Dubbletter** på en kolumn som till största del är unik men ändå har
 *   upprepningar. Användarnamn och e-post ska vara unika; tre av fyrtio
 *   som förekommer två gånger är det intressanta fallet. En kolumn där
 *   nästan allt upprepas (avdelning, ort) får inget märke — där är
 *   upprepningen meningen. Datum och tal hoppas över.
 * - **Lika** på en kolumn som till största del har samma värden som en
 *   kolumn längre till vänster: samma fält har kommit med två gånger.
 *
 * Trösklarna är medvetet grova. Märket är en hint att titta, inte ett
 * påstående; panelerna Dubbletter och Städa gör själva jobbet.
 */
export interface Dubbletthint {
  /** Värden som förekommer mer än en gång. */
  varden: number
  /** Rader utöver den första för varje sådant värde. */
  rader: number
}

export interface Likhint {
  /** Kolumnen längre till vänster som den här liknar. */
  annan: Column
  /** Andel rader, där båda är ifyllda, som har samma värde. 0–1. */
  andel: number
}

export interface Hintar {
  dubbletter: Map<ColumnId, Dubbletthint>
  lika: Map<ColumnId, Likhint>
  /**
   * Färgton per kolumn för de som liknar varandra: båda i ett par får samma
   * nummer (1 och uppåt), så att de syns ihop även när de står långt isär.
   */
  grupp: Map<ColumnId, number>
}

const MINST_RADER = 10
/** Så stor del av kolumnen ska vara unik för att upprepningar ska vara värda ett märke. */
const UNIK_ANDEL = 0.7
/** Så stor del lika för att två kolumner ska räknas som samma fält. */
const LIKA_ANDEL = 0.9

function kandidat(col: Column): boolean {
  return !col.hidden && (col.type === 'text' || col.type === 'email')
}

export function dubbletthint(col: Column): Dubbletthint | null {
  if (!kandidat(col)) return null
  const antal = codeCounts(col)
  let ifyllda = 0
  let unika = 0
  let varden = 0
  let extra = 0
  // Kod 0 är den tomma cellen.
  for (let k = 1; k < antal.length; k++) {
    const n = antal[k]!
    if (n === 0) continue
    ifyllda += n
    unika += 1
    if (n > 1) {
      varden += 1
      extra += n - 1
    }
  }
  if (ifyllda < MINST_RADER || varden === 0) return null
  if (unika < ifyllda * UNIK_ANDEL) return null
  return { varden, rader: extra }
}

const norm = (v: string) => v.trim().toLowerCase()

/** Märken för hela ramen. Räknas en gång per dataändring, se anroparen. */
export function raknaHintar(frame: Frame): Hintar {
  const dubbletter = new Map<ColumnId, Dubbletthint>()
  const lika = new Map<ColumnId, Likhint>()
  const kolumner = frame.columns.filter(kandidat)
  for (const c of kolumner) {
    const h = dubbletthint(c)
    if (h) dubbletter.set(c.id, h)
  }
  // Lika: varje kolumn mot dem till vänster. Första träffen räcker.
  for (let j = 1; j < kolumner.length; j++) {
    const b = kolumner[j]!
    for (let i = 0; i < j; i++) {
      const a = kolumner[i]!
      let bada = 0
      let samma = 0
      for (let r = 0; r < frame.rowCount; r++) {
        if (a.codes[r] === 0 || b.codes[r] === 0) continue
        bada += 1
        if (norm(getCell(a, r)) === norm(getCell(b, r))) samma += 1
      }
      if (bada >= MINST_RADER && samma >= bada * LIKA_ANDEL) {
        lika.set(b.id, { annan: a, andel: samma / bada })
        break
      }
    }
  }
  // Grupperna: en kolumn som liknar en annan ärver dess nummer, så att en
  // kedja (c ≈ b ≈ a) blir en enda ton.
  const grupp = new Map<ColumnId, number>()
  let nasta = 1
  for (const c of kolumner) {
    const l = lika.get(c.id)
    if (!l) continue
    let n = grupp.get(l.annan.id)
    if (n === undefined) {
      n = nasta++
      grupp.set(l.annan.id, n)
    }
    grupp.set(c.id, n)
  }
  return { dubbletter, lika, grupp }
}
