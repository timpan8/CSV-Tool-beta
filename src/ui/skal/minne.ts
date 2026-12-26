import type { Frame } from '../../core/types.js'
import { getCell } from '../../core/frame/column.js'
import {
  laggTillKolumnminne,
  minneslage,
  minnesforslag,
  type Minnesforslag,
} from '../../state/minne.js'
import { notify, type Atgard } from '../../state/store.js'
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
        laggTillKolumnminne(forslag.namn)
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
