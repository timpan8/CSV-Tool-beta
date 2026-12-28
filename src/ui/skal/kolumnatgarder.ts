import { fragaText } from '../../state/bekraftelse.js'
import type { ColumnId, ColumnType } from '../../core/types.js'
import {
  columnIndex,
  duplicateColumn,
  findColumn,
  insertColumn,
  moveColumn,
  removeColumn,
  uniqueColumnName,
} from '../../core/frame/frame.js'
import { dopOmIRegel } from '../../core/ops/columns.js'
import type { Profilsteg } from '../../core/ops/profil.js'
import { bumpaUtseende, notify, runStep, setActiveColumn, touch, undo } from '../../state/store.js'
import { taBortKolumner as taBortKolumnerSteg } from '../../state/edits.js'
import { anpassadBredd } from '../grid/bredd.js'
import { kolumner as kolumnerText, t, tf } from '../sprak.js'
import type { SkalLage } from './lage.js'
import { komIhagTid, kolumnforslag, medKomIhag, namnbytesforslag, platsforslag } from './minne.js'
import { formatCount } from '../../core/locale/sv.js'

const TYPCYKEL: ColumnType[] = ['text', 'number', 'date', 'email', 'bool']

/* ---------- Kolumnåtgärder ---------- */

/** Kolumnåtgärderna, var och en som ett ångringsbart steg. */
export function useKolumnatgarder({ tab, frame }: Pick<SkalLage, 'tab' | 'frame'>) {
  /**
   * Kör en kolumnåtgärd som ett ångringsbart steg.
   *
   * `profil` är samma ändring uttryckt som data. Åtgärder utan beskrivning —
   * flytta, infoga och duplicera — går inte att köra om på en annan fil utan
   * att gissa: positionen och namnet ”Ny kolumn” betyder ingenting där.
   */
  const kor = (
    label: string,
    kind: string,
    apply: () => void,
    revert: () => void,
    profil?: Profilsteg,
  ) => {
    if (!tab) return
    runStep(tab, { label, kind, apply, revert, profil })
  }

  const flyttaKolumn = (id: ColumnId, toIndex: number) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    const from = columnIndex(frame, id)
    if (from === toIndex) return
    kor(
      tf('Flyttade kolumnen {0}', col.name),
      'move',
      () => moveColumn(frame, id, toIndex),
      () => moveColumn(frame, id, from),
    )
    // Flytten får en notis bara när Minnet har något att fråga om: utan
    // *Kom ihåg?* vore den bara brus efter varje drag.
    const komIhag = medKomIhag({ etikett: t('Ångra'), kor: () => tab && undo(tab) }, platsforslag(frame, col))
    if (Array.isArray(komIhag))
      notify(tf('Kolumnen ”{0}” flyttad till plats {1}.', col.name, formatCount(columnIndex(frame, id) + 1)), {
        atgard: komIhag,
        tid: komIhagTid(),
      })
  }

  const vaxlaDold = (id: ColumnId) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    const nyDold = !col.hidden
    kor(
      tf(nyDold ? 'Dolde kolumnen {0}' : 'Visade kolumnen {0}', col.name),
      'hide',
      () => {
        col.hidden = nyDold
      },
      () => {
        col.hidden = !nyDold
      },
      { typ: 'doljKolumn', kolumn: col.name, dold: nyDold },
    )
  }

  /** Visar alla dolda kolumner igen, som ett ångringsbart steg. */
  const visaDolda = () => {
    if (!frame) return
    const dolda = frame.columns.filter((c) => c.hidden)
    if (dolda.length === 0) return
    kor(
      `Visade ${dolda.length} dolda kolumner`,
      'hide',
      () => {
        for (const c of dolda) c.hidden = false
      },
      () => {
        for (const c of dolda) c.hidden = true
      },
    )
  }

  const infogaKolumn = (atIndex?: number) => {
    if (!frame) return
    const namn = uniqueColumnName(frame.columns.map((c) => c.name), 'Ny kolumn')
    const index = atIndex ?? frame.columns.length
    let skapad: ColumnId | null = null
    kor(
      tf('Infogade kolumnen {0}', namn),
      'insert',
      () => {
        const col = insertColumn(frame, namn, index)
        skapad = col.id
        setActiveColumn(col.id)
      },
      () => {
        if (skapad) removeColumn(frame, skapad)
      },
    )
  }

  const taBortKolumn = (id: ColumnId) => {
    if (!frame || !tab) return
    const col = findColumn(frame, id)
    if (!col) return
    const index = columnIndex(frame, id)
    kor(
      tf('Tog bort kolumnen {0}', col.name),
      'drop',
      () => {
        removeColumn(frame, id)
      },
      () => {
        frame.columns.splice(index, 0, col)
      },
      { typ: 'taBortKolumn', kolumn: col.name },
    )
    notify(tf('Kolumnen ”{0}” togs bort.', col.name), {
      atgard: medKomIhag({ etikett: t('Ångra'), kor: () => tab && undo(tab) }, kolumnforslag(col, frame)),
      tid: komIhagTid(),
    })
  }

  /**
   * Flera markerade kolumner på en gång, som ett enda ångringsbart steg.
   *
   * Högerklick på en rubrik i en markering över flera kolumner tog förr bara
   * bort den man klickade på (Tim, 2026-12-27). En ensam kolumn går den
   * vanliga vägen, med *Kom ihåg?* i notisen.
   */
  const taBortFleraKolumner = (ider: ColumnId[]) => {
    if (!tab) return
    if (ider.length === 1) {
      taBortKolumn(ider[0]!)
      return
    }
    const n = taBortKolumnerSteg(tab, ider, tf('Tog bort {0}', kolumnerText(ider.length)))
    if (n === 0) return
    notify(tf('{0} togs bort.', kolumnerText(n)), { atgard: { etikett: t('Ångra'), kor: () => tab && undo(tab) } })
  }

  /** Döljer alla kolumner i listan som inte redan är dolda. */
  const doljKolumner = (ider: ColumnId[]) => {
    if (!frame) return
    for (const id of ider) {
      const col = findColumn(frame, id)
      if (col && !col.hidden) vaxlaDold(id)
    }
  }

  const dopOmKolumn = async (id: ColumnId) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    const svar = await fragaText({
      rubrik: tf('Byt namn på {0}', col.name),
      falt: { etikett: t('Nytt namn'), varde: col.name },
      ok: t('Byt namn'),
    })
    if (svar === null) return
    const nytt = uniqueColumnName(
      frame.columns.filter((c) => c.id !== id).map((c) => c.name),
      svar,
    )
    const gammalt = col.name
    if (nytt === gammalt) return
    /*
     * Mallar som läser kolumnen skrivs om i samma steg.
     *
     * Utan det hade en omdöpning tyst brutit varje regel som nämner
     * kolumnen — ett handgrepp som inte har med mallen att göra hade förstört
     * den. Ångra tar tillbaka både namnet och mallarna, eftersom de ändras i
     * samma steg.
     */
    const berorda = frame.columns
      .map((c) => ({ col: c, fore: c.regel, efter: c.regel ? dopOmIRegel(c.regel, gammalt, nytt) : null }))
      .filter((b) => b.efter !== null)
    kor(
      tf('Bytte namn: {0} → {1}', gammalt, nytt),
      'rename',
      () => {
        col.name = nytt
        for (const b of berorda) b.col.regel = b.efter!
      },
      () => {
        col.name = gammalt
        for (const b of berorda) b.col.regel = b.fore
      },
      { typ: 'dopOm', kolumn: gammalt, till: nytt },
    )
    // Samma namnbyte nästa gång? Minnet kan göra det automatiskt (Tim, 2026-12-27).
    notify(tf('Kolumnen heter nu ”{0}”.', nytt), {
      atgard: medKomIhag({ etikett: t('Ångra'), kor: () => tab && undo(tab) }, namnbytesforslag(gammalt, nytt)),
      tid: komIhagTid(),
    })
  }

  const dupliceraKolumn = (id: ColumnId) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    let skapad: ColumnId | null = null
    kor(
      tf('Duplicerade kolumnen {0}', col.name),
      'duplicate',
      () => {
        skapad = duplicateColumn(frame, id)?.id ?? null
      },
      () => {
        if (skapad) removeColumn(frame, skapad)
      },
    )
  }

  const sattTyp = (id: ColumnId, typ: ColumnType) => {
    if (!frame) return
    const col = findColumn(frame, id)
    // Att välja den typ kolumnen redan har är inte ett tomt val: det låser
    // den, så att automatisk omtolkning inte gör 01234 till ett tal.
    if (!col || (col.type === typ && col.typeLocked)) return
    const gammal = col.type
    const gammalLast = col.typeLocked
    kor(
      tf('Satte typ på {0}: {1}', col.name, typ),
      'type',
      () => {
        col.type = typ
        // Ett manuellt val ska inte skrivas över av automatisk omtolkning.
        col.typeLocked = true
      },
      () => {
        col.type = gammal
        col.typeLocked = gammalLast
      },
      { typ: 'sattTyp', kolumn: col.name, kolumntyp: typ },
    )
  }

  const cyklaTyp = (id: ColumnId) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    sattTyp(id, TYPCYKEL[(TYPCYKEL.indexOf(col.type) + 1) % TYPCYKEL.length]!)
  }

  /**
   * Bredd efter innehållet.
   *
   * Går genom `andraBredd` och hamnar därför inte i ångra-historiken —
   * bredd är utseende, inte data.
   */
  const anpassaKolumnbredd = (id: ColumnId) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    const bredd = anpassadBredd(col, frame)
    if (bredd !== null) andraBredd(id, bredd)
  }

  const andraBredd = (id: ColumnId, bredd: number) => {
    if (!frame) return
    const col = findColumn(frame, id)
    if (!col) return
    // Bredd är utseende, inte data, och hör inte hemma i ångra-historiken —
    // annars känns Ctrl+Z trasigt när den backar en kolumnbredd. Men den ska
    // sparas, och det är `bumpaUtseende` som ser till det.
    col.width = bredd
    if (tab) bumpaUtseende(tab)
    else touch()
  }

  return {
    flyttaKolumn,
    vaxlaDold,
    visaDolda,
    infogaKolumn,
    taBortKolumn,
    taBortFleraKolumner,
    doljKolumner,
    dopOmKolumn,
    dupliceraKolumn,
    sattTyp,
    cyklaTyp,
    anpassaKolumnbredd,
    andraBredd,
  }
}
