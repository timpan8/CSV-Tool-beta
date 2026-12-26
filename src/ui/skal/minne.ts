import type { Column, Frame } from '../../core/types.js'
import { signal } from '@preact/signals'

/**
 * Plockaren: när en redigerare i Minnet har ett namnfält i fokus kan man
 * klicka på en kolumnrubrik eller en cell i tabellen i stället för att
 * skriva. Redigeraren registrerar sig här; Innehall ropar när man klickar.
 * `varde` är `null` vid klick på rubriken.
 */
export const plockare = signal<((namn: string, varde: string | null) => void) | null>(null)

import { columnIndex } from '../../core/frame/frame.js'
import { getCell } from '../../core/frame/column.js'
import {
  filprofil,
  laggTillKolumnminne,
  minneslage,
  minnesforslag,
  type Minnesforslag,
} from '../../state/minne.js'
import { notify, undo, type Atgard, type Tab } from '../../state/store.js'
import { ordnaKolumner, taBortKolumner, taBortRader } from '../../state/edits.js'
import { matchaMinne, taProv, type Minnestraff } from '../../state/minne.js'
import { korSteg } from '../../state/profiler.js'
import { beskrivSteg, type Profilsteg } from '../../core/ops/profil.js'
import { kolumner as kolumnerText, rader as raderText } from '../sprak.js'
import { formatCount } from '../../core/locale/sv.js'
import { t, tf } from '../sprak.js'

/*
 * Ingången till Minnet ligger där handlingen sker: i notisen efter en
 * borttagning, bredvid Ångra. Inte i en meny — Profiler ligger i en meny,
 * och det är därför de inte används (Tim, 2026-12-26).
 */

/** Raderna som text, kolumn för kolumn, innan de tas bort. */
export function radbild(frame: Frame, rader: number[]): Minnesforslag {
  // En kolumn per namn: en sammanslagen fil kan ha Email och email, och då
  // ska värdet stå en gång.
  const sedda = new Set<string>()
  const kolumner = frame.columns.filter((c) => {
    if (c.hidden) return false
    const n = c.name.trim().toLowerCase()
    if (sedda.has(n)) return false
    sedda.add(n)
    return true
  })
  return {
    typ: 'rader',
    kolumner: kolumner.map((c) => c.name),
    rader: rader.map((rad) => Object.fromEntries(kolumner.map((c) => [c.name, getCell(c, rad)]))),
  }
}

/** Kolumnen som förslag: namnet och ett prov på innehållet, för den utökade kontrollen. */
export function kolumnforslag(col: Column, frame: Frame): Minnesforslag {
  return { typ: 'kolumn', namn: col.name, prov: taProv(col), fil: filprofil(frame) }
}

/** Verktyget som just kördes, som förslag: stegen är samma data som i en profil. */
export function verktygsforslag(steg: (Profilsteg | undefined)[]): Minnesforslag | null {
  const rena = steg.filter((x): x is Profilsteg => x !== undefined)
  return rena.length > 0 ? { typ: 'verktyg', steg: rena } : null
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
        laggTillKolumnminne(forslag.namn, forslag.prov, forslag.fil)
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
  vad: { rader: boolean; kolumner: boolean; ordning: boolean; verktyg: boolean | Set<string> } = {
    rader: true,
    kolumner: true,
    ordning: true,
    verktyg: true,
  },
): string[] {
  const delar: string[] = []
  // Verktygen först: de skriver om värden som raderna sedan jämförs mot.
  for (const v of traff.verktyg) {
    if (vad.verktyg === false || (vad.verktyg instanceof Set && !vad.verktyg.has(v.regel.id))) continue
    const r = korSteg(tab, v.steg)
    if (r.utfall === 'kord' && r.andrade > 0) delar.push(`${beskrivSteg(v.steg)} (${formatCount(r.andrade)})`)
  }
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

/** Flikar som redan fått sina automatiska regler, och vilka regler det blev. En gång per öppnad fil. */
const automatiskt = new WeakMap<Tab, Set<string>>()

/** Reglerna som redan körts automatiskt i fliken: de räknas inte som kvar att göra. */
export function redanAutomatiskt(tab: Tab): ReadonlySet<string> {
  return automatiskt.get(tab) ?? new Set()
}

/**
 * Kör reglerna med läget *automatiskt* på en nyöppnad flik. Ett steg under
 * Ångra per regel, och en notis som säger vad som hände.
 */
export function korAutomatiskt(tab: Tab): void {
  if (automatiskt.has(tab)) return
  const auto = new Set<string>()
  automatiskt.set(tab, auto)
  if (minneslage.value !== 'pa') return
  const traff = matchaMinne(tab.frame)
  for (const v of traff.verktyg) if (v.regel.lage === 'auto') auto.add(v.regel.id)
  if (auto.size === 0) return
  const delar = stadaUrMinnet(tab, traff, { rader: false, kolumner: false, ordning: false, verktyg: auto })
  if (delar.length > 0)
    notify(`${t('Minnet gjorde automatiskt')}: ${delar.join(', ')}.`, {
      atgard: { etikett: t('Ångra'), kor: () => undo(tab) },
      tid: 12000,
    })
}
