import { signal } from '@preact/signals'
import type { Column, ColumnId, Frame } from '../core/types.js'
import {
  columnBytes,
  getCell,
  intern,
  restoreColumn,
  snapshotColumn,
  type ColumnSnapshot,
} from '../core/frame/column.js'
import { findColumn, insertRows } from '../core/frame/frame.js'
import { medFarg } from '../core/frame/farg.js'
import type { Matchningspar } from '../core/ops/match.js'
import type { Uppdateringsplan } from '../core/ops/uppdatera.js'
import { runStep, type Tab } from './store.js'
import { celler, rader, tf } from '../ui/sprak.js'
import { arUppe, oppnaVy, stangVy } from './vylage.js'

/**
 * Vyn *Uppdatera ur fil* och det enda steget den skriver.
 *
 * Vyn håller inget arbete över tid: planen räknas om ur filerna medan man
 * ställer in, och körningen är ett steg. Förvalet — vilken fil som är stommen
 * och vilken som är uppdateringen — kommer från jobbkortet och läses en gång
 * när vyn öppnas, som hos sammanslagningen.
 */
export const uppdateraOppen = arUppe('uppdatera')

export const uppdateraForval = signal<{ stomme: string; kalla: string } | null>(null)

export function oppnaUppdateraMed(stomme: string, kalla: string): void {
  uppdateraForval.value = { stomme, kalla }
  oppnaVy({ typ: 'uppdatera' })
}

export function stangUppdatera(): void {
  stangVy('uppdatera')
}

export interface Uppdateringskorning {
  /** Palettfärg 1–7 på de ändrade cellerna, eller null för ingen. */
  farg: number | null
  /**
   * Rader ur uppdateringen som saknas i stommen läggs till sist, med
   * nyckelkolumnerna och de uppdaterade kolumnerna ifyllda. Null hoppar
   * över dem.
   */
  nyaRader: { kalla: Frame; nyckel: readonly Matchningspar[] } | null
}

/**
 * Skriver in planen i stommen som **ett** ångra-steg.
 *
 * Cellerna skrivs direkt i kolumnerna och färgas i samma svep; de nya
 * raderna läggs till sist. Allt backas med ett Ctrl+Z — en uppdatering som
 * tog tre ångra-steg att få bort hade varit svårare att lita på än en som
 * tar ett, och det är tilliten som är hela poängen med verktyget.
 *
 * Utan nya rader sparas bara de kolumner som rörs. Med nya rader sparas hela
 * ramen, precis som vid inklistring: `insertRows` bygger om varje kolumn.
 */
export function tillampaUppdatering(
  tab: Tab,
  plan: Uppdateringsplan,
  val: Uppdateringskorning,
  kallaNamn: string,
): { celler: number; rader: number } {
  const frame = tab.frame
  const nya = val.nyaRader && plan.nyaRader.length > 0 ? val.nyaRader : null
  const antalNya = nya ? plan.nyaRader.length : 0
  const antalCeller = plan.andradeCeller
  if (antalCeller === 0 && antalNya === 0) return { celler: 0, rader: 0 }

  const berorda = nya ? frame.columns.slice() : plan.kolumner.map((k) => k.mal)
  const bilder = new Map<ColumnId, ColumnSnapshot>()
  for (const col of berorda) bilder.set(col.id, snapshotColumn(col))
  const kolumnerFore = frame.columns.slice()
  const radAntalFore = frame.rowCount
  const sourceRowFore = frame.sourceRow.slice()
  let vikt = 0
  for (const bild of bilder.values()) vikt += columnBytes(bild)

  /*
   * Vad som fylls i på en ny rad: nyckelkolumnerna (annars går raden inte
   * att känna igen) och de kolumner som uppdateras. Resten lämnas tomt; en
   * rad som bara finns i uppdateringen har inga andra uppgifter att ge.
   */
  const fyllning: { mal: Column; kalla: Column }[] = []
  if (nya) {
    const tagna = new Set<ColumnId>()
    for (const p of nya.nyckel) {
      const mal = findColumn(frame, p.vansterColId)
      const kalla = findColumn(nya.kalla, p.hogerColId)
      if (mal && kalla && !tagna.has(mal.id)) {
        tagna.add(mal.id)
        fyllning.push({ mal, kalla })
      }
    }
    for (const k of plan.kolumner) {
      if (!tagna.has(k.mal.id)) {
        tagna.add(k.mal.id)
        fyllning.push({ mal: k.mal, kalla: k.kalla })
      }
    }
  }

  const label =
    antalNya > 0
      ? tf('Uppdaterade {0} och lade till {1} ur {2}', celler(antalCeller), rader(antalNya), kallaNamn)
      : tf('Uppdaterade {0} ur {1}', celler(antalCeller), kallaNamn)

  runStep(tab, {
    label,
    kind: 'uppdatera',
    vikt: vikt + (nya ? sourceRowFore.byteLength : 0),
    apply: () => {
      for (const k of plan.kolumner) {
        // Kolumnobjektet kan ha bytts vid en omritning; skriv i det som finns.
        const col = findColumn(frame, k.mal.id) ?? k.mal
        for (const c of k.celler) {
          col.codes[c.rad] = intern(col, c.efter)
          if (val.farg !== null) col.flags[c.rad] = medFarg(col.flags[c.rad]!, val.farg)
        }
      }
      if (nya) {
        const forsta = frame.rowCount
        insertRows(frame, forsta, antalNya)
        plan.nyaRader.forEach((h, i) => {
          const rad = forsta + i
          for (const f of fyllning) {
            const col = findColumn(frame, f.mal.id) ?? f.mal
            const kalla = findColumn(nya.kalla, f.kalla.id) ?? f.kalla
            col.codes[rad] = intern(col, getCell(kalla, h))
            if (val.farg !== null) col.flags[rad] = medFarg(col.flags[rad]!, val.farg)
          }
        })
      }
    },
    revert: () => {
      if (nya) {
        frame.columns = kolumnerFore
        frame.rowCount = radAntalFore
        frame.sourceRow = sourceRowFore.slice()
      }
      for (const col of frame.columns) {
        const bild = bilder.get(col.id)
        if (bild) restoreColumn(col, bild)
      }
    },
  })
  return { celler: antalCeller, rader: antalNya }
}
