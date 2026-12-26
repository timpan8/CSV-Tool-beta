import type { Column, Frame } from '../../core/types.js'
import { columnIndex } from '../../core/frame/frame.js'
import { getCell } from '../../core/frame/column.js'
import {
  laggTillKolumnminne,
  minneslage,
  minnesforslag,
  type Minnesforslag,
} from '../../state/minne.js'
import { notify, type Atgard, type Tab } from '../../state/store.js'
import { ordnaKolumner, taBortKolumner, taBortRader } from '../../state/edits.js'
import { matchaMinne, taProv, type Minnestraff } from '../../state/minne.js'
import { kolumner as kolumnerText, rader as raderText } from '../sprak.js'
import { t, tf } from '../sprak.js'

/*
 * Ingången till Minnet ligger där handlingen sker: i notisen efter en
 * borttagning, bredvid Ångra. Inte i en meny — Profiler ligger i en meny,
 * och det är därför de inte används (Tim, 2026-12-26).
 */

/** Raderna som text, kolumn för kolumn, innan de tas bort. */
export function radbild(frame: Frame, rader: number[]): Minnesforslag {
  const kolumner = frame.columns.filter((c) => !c.hidden)
  return {
    typ: 'rader',
    kolumner: kolumner.map((c) => c.name),
    rader: rader.map((rad) => Object.fromEntries(kolumner.map((c) => [c.name, getCell(c, rad)]))),
  }
}

/** Kolumnen som förslag: namnet och ett prov på innehållet, för den utökade kontrollen. */
export function kolumnforslag(col: Column): Minnesforslag {
  return { typ: 'kolumn', namn: col.name, prov: taProv(col) }
}

/** Platsen en kolumn just fick: numret och grannarna, så panelen kan erbjuda båda. */
export function platsforslag(frame: Frame, col: Column): Minnesforslag {
  const i = columnIndex(frame, col.id)
  return {
    typ: 'plats',
    namn: col.name,
    plats: i + 1,
    vanster: frame.columns[i - 1]?.name ?? null,
    hoger: frame.columns[i + 1]?.name ?? null,
  }
}

/**
 * Ångra, och *Kom ihåg?* när Minnet får föreslå.
 *
 * Med Minnet på läggs en kolumn in direkt — ett tryck räcker, det finns
 * inget att välja. Rader öppnar panelen, där man kryssar i vilka värden som
 * känner igen raden. Avstängt öppnar panelen med frågan om att slå på;
 * *Fråga inte igen* tar bort knappen helt.
 */
export function medKomIhag(angra: Atgard, forslag: Minnesforslag): Atgard | Atgard[] {
  if (minneslage.value === 'aldrig') return angra
  const komIhag: Atgard = {
    etikett: t('Kom ihåg?'),
    kor: () => {
      if (minneslage.value === 'pa' && forslag.typ === 'kolumn') {
        laggTillKolumnminne(forslag.namn, forslag.prov)
        notify(tf('Kolumnen ”{0}” ligger nu i Minnet.', forslag.namn))
        return
      }
      minnesforslag.value = forslag
    },
  }
  return [angra, komIhag]
}

/** Notisen står kvar lite längre när den har något att fråga. */
export function komIhagTid(): number | undefined {
  return minneslage.value === 'aldrig' ? undefined : 12000
}

/**
 * Tar bort det Minnet känner igen i en flik: raderna, sedan kolumnerna.
 * Två steg under Ångra. Returnerar delarna till notisen, tomt om inget fanns.
 */
export function stadaUrMinnet(
  tab: Tab,
  traff: Minnestraff = matchaMinne(tab.frame),
  vad: { rader: boolean; kolumner: boolean; ordning: boolean } = { rader: true, kolumner: true, ordning: true },
): string[] {
  const delar: string[] = []
  const rader = [...traff.rader.keys()]
  if (vad.rader && rader.length > 0) {
    taBortRader(tab, rader, tf('Tog bort {0} ur Minnet', raderText(rader.length)))
    delar.push(tf('{0} ur Minnet bort', raderText(rader.length)))
  }
  if (vad.kolumner && traff.kolumner.length > 0) {
    const n = taBortKolumner(
      tab,
      traff.kolumner.map((c) => c.id),
      tf('Tog bort {0} ur Minnet', kolumnerText(traff.kolumner.length)),
    )
    if (n > 0) delar.push(tf('{0} ur Minnet bort', kolumnerText(n)))
  }
  if (vad.ordning && traff.ordning) {
    ordnaKolumner(tab, traff.ordning, t('Ordnade kolumnerna ur Minnet'))
    delar.push(t('kolumnerna ordnade'))
  }
  return delar
}
