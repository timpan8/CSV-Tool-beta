import type { Column, ColumnId, Frame } from '../types.js'
import { findColumn, visibleColumns } from '../frame/frame.js'
import { getCell } from '../frame/column.js'
import { matcha, type Matchning, type Matchningspar } from './match.js'
import { rubriknyckel, synonymgrupp } from './rubriker.js'

/**
 * Uppdatera ur fil.
 *
 * En lista man arbetar med — slutdatum för användare, säg — och en nyare,
 * mindre lista med aktuella värden. Frågan är inte *vilka rader hör ihop*
 * (det svarar sammanslagningen på, och bygger en ny fil) och inte *är det
 * här samma sak* (det svarar jämförelsen på, med färg). Frågan är: **skriv in
 * de nya värdena i raderna som redan finns, och rör ingenting annat.**
 *
 * Planen räknas före körningen och visar varje cell som skulle ändras, med
 * före och efter. Rader i stommen som inte finns i uppdateringen rörs inte.
 * Rader i uppdateringen som inte hittar någon rad i stommen räknas och kan
 * läggas till sist, men aldrig tyst: att en användare saknas i listan är en
 * uppgift, inte ett fel att släta över.
 *
 * Matchningen är sammanslagningens egen (`matcha`), med samma nyckeltyper.
 * Matchar en stomrad flera uppdateringsrader tas den första, och raden
 * räknas som osäker så att det syns.
 */
export interface Uppdateringspar {
  /** Kolumnen i stommen som skrivs. */
  malColId: ColumnId
  /** Kolumnen i uppdateringen som värdet hämtas ur. */
  kallColId: ColumnId
}

export interface Uppdateringsval {
  /**
   * Om ett tomt värde i uppdateringen får tömma cellen i stommen.
   *
   * Av som förval: en tom cell i en exportfil betyder oftare *okänt* än
   * *ska raderas*, och ett slutdatum som försvinner är svårare att upptäcka
   * än ett som står kvar.
   */
  skrivTomma: boolean
}

export interface Cellandring {
  /** Fysisk rad i stommen. */
  rad: number
  fore: string
  efter: string
}

export interface Kolumnandring {
  par: Uppdateringspar
  mal: Column
  kalla: Column
  celler: Cellandring[]
  /** Matchade celler som redan hade det nya värdet. */
  lika: number
  /** Matchade celler där uppdateringen var tom och därför hoppades över. */
  hoppadeTomma: number
}

export interface Uppdateringsplan {
  matchning: Matchning
  kolumner: Kolumnandring[]
  andradeCeller: number
  /** Antal stomrader med minst en ändrad cell. */
  andradeRader: number
  lika: number
  hoppadeTomma: number
  /** Stomrader som inte finns i uppdateringen. De rörs inte. */
  utanUppdatering: number
  /** Uppdateringens rader som inte hittar någon stomrad, i filens ordning. */
  nyaRader: number[]
  /** Stomrader som matchar mer än en uppdateringsrad; den första tas. */
  flera: number
  /** Rader med tom nyckel, på båda sidor. De matchar aldrig. */
  tommaNycklar: number
}

/** Mål och källa per stomrad: den första träffen när det finns flera. */
export function forstaTraff(matchning: Matchning): Map<number, number> {
  const karta = new Map<number, number>()
  for (const p of matchning.par) {
    if (!karta.has(p.v)) karta.set(p.v, p.h)
  }
  return karta
}

/**
 * Föreslår vilka kolumner som ska uppdateras: de som heter samma sak i båda
 * filerna, eller är synonymer (`Namn`/`Name`), utom nyckelkolumnerna.
 *
 * Förslaget är en startpunkt som syns och går att ändra, inte ett beslut.
 * Exakt namn går före synonym, och en källkolumn binds bara en gång.
 */
export function foreslaUppdateringspar(
  stomme: Frame,
  kalla: Frame,
  nyckel: readonly Matchningspar[],
): Uppdateringspar[] {
  const nyckelMal = new Set(nyckel.map((p) => p.vansterColId))
  const nyckelKalla = new Set<ColumnId>()
  for (const p of nyckel) {
    nyckelKalla.add(p.hogerColId)
    if (p.hogerColId2) nyckelKalla.add(p.hogerColId2)
  }
  const kandidater = visibleColumns(kalla).filter((c) => !nyckelKalla.has(c.id))
  const tagna = new Set<ColumnId>()
  const ut: Uppdateringspar[] = []
  for (const mal of visibleColumns(stomme)) {
    if (nyckelMal.has(mal.id)) continue
    const n = rubriknyckel(mal.name)
    if (n === '') continue
    let traff = kandidater.find((c) => !tagna.has(c.id) && rubriknyckel(c.name) === n)
    if (!traff) {
      const grupp = synonymgrupp(n)
      if (grupp >= 0) {
        traff = kandidater.find((c) => !tagna.has(c.id) && synonymgrupp(rubriknyckel(c.name)) === grupp)
      }
    }
    if (!traff) continue
    tagna.add(traff.id)
    ut.push({ malColId: mal.id, kallColId: traff.id })
  }
  return ut
}

export function planeraUppdatering(
  stomme: Frame,
  kalla: Frame,
  nyckel: readonly Matchningspar[],
  par: readonly Uppdateringspar[],
  val: Uppdateringsval,
): Uppdateringsplan {
  const matchning = matcha(stomme, kalla, nyckel)
  const traff = forstaTraff(matchning)
  const kolumner: Kolumnandring[] = []
  const andradeRader = new Set<number>()
  let lika = 0
  let hoppadeTomma = 0

  for (const p of par) {
    const mal = findColumn(stomme, p.malColId)
    const kallkol = findColumn(kalla, p.kallColId)
    if (!mal || !kallkol) continue
    const post: Kolumnandring = { par: p, mal, kalla: kallkol, celler: [], lika: 0, hoppadeTomma: 0 }
    for (const [v, h] of traff) {
      const efter = getCell(kallkol, h)
      const fore = getCell(mal, v)
      if (efter === '' && !val.skrivTomma) {
        if (fore !== '') post.hoppadeTomma += 1
        else post.lika += 1
        continue
      }
      if (efter === fore) {
        post.lika += 1
        continue
      }
      post.celler.push({ rad: v, fore, efter })
      andradeRader.add(v)
    }
    // Ordningen i planen är filens, så att listan går att läsa uppifrån.
    post.celler.sort((a, b) => a.rad - b.rad)
    lika += post.lika
    hoppadeTomma += post.hoppadeTomma
    kolumner.push(post)
  }

  return {
    matchning,
    kolumner,
    andradeCeller: kolumner.reduce((n, k) => n + k.celler.length, 0),
    andradeRader: andradeRader.size,
    lika,
    hoppadeTomma,
    utanUppdatering: matchning.vansterUtan.length,
    nyaRader: matchning.hogerUtan,
    flera: matchning.vansterFlera,
    tommaNycklar: matchning.tommaVanster + matchning.tommaHoger,
  }
}
