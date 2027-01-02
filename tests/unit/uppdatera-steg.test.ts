import { describe, expect, it } from 'vitest'
import { createColumn, getCell, intern } from '../../src/core/frame/column.js'
import { createFrame } from '../../src/core/frame/frame.js'
import { cellfarg } from '../../src/core/frame/farg.js'
import type { Frame } from '../../src/core/types.js'
import type { Matchningspar } from '../../src/core/ops/match.js'
import { planeraUppdatering } from '../../src/core/ops/uppdatera.js'
import { nyTab, redo, undo } from '../../src/state/store.js'
import { tillampaUppdatering } from '../../src/state/uppdatera.js'

function frameOf(namn: string, headers: string[], rows: string[][]): Frame {
  const cols = headers.map((h) => createColumn(h, rows.length))
  rows.forEach((row, r) => row.forEach((v, c) => (cols[c]!.codes[r] = intern(cols[c]!, v))))
  return createFrame(namn, cols, rows.length)
}

function uppsattning() {
  const stomme = frameOf(
    'användare.csv',
    ['Användarnamn', 'Slutdatum'],
    [
      ['anna', '2026-12-31'],
      ['erik', '2026-06-30'],
      ['asa', ''],
    ],
  )
  const kalla = frameOf(
    'nya.csv',
    ['Username', 'Slutdatum'],
    [
      ['anna', '2027-06-30'],
      ['erik', '2026-06-30'],
      ['petra', '2027-12-31'],
    ],
  )
  const nyckel: Matchningspar[] = [
    { vansterColId: stomme.columns[0]!.id, hogerColId: kalla.columns[0]!.id, typ: 'oberoende' },
  ]
  const par = [{ malColId: stomme.columns[1]!.id, kallColId: kalla.columns[1]!.id }]
  const tab = nyTab(stomme)
  return { stomme, kalla, nyckel, par, tab }
}

describe('tillampaUppdatering', () => {
  it('skriver de ändrade cellerna, färgar dem, och backar med ett steg', () => {
    const { stomme, kalla, nyckel, par, tab } = uppsattning()
    const plan = planeraUppdatering(stomme, kalla, nyckel, par, { skrivTomma: false })
    const svar = tillampaUppdatering(tab, plan, { farg: 4, nyaRader: null }, 'nya.csv')
    expect(svar).toEqual({ celler: 1, rader: 0 })
    const slut = stomme.columns[1]!
    expect(getCell(slut, 0)).toBe('2027-06-30')
    expect(cellfarg(slut.flags[0]!)).toBe(4)
    expect(getCell(slut, 1)).toBe('2026-06-30')
    expect(cellfarg(slut.flags[1]!)).toBe(0)
    expect(tab.history).toHaveLength(1)
    expect(tab.history[0]!.label).toContain('nya.csv')

    undo(tab)
    expect(getCell(slut, 0)).toBe('2026-12-31')
    expect(cellfarg(slut.flags[0]!)).toBe(0)
    redo(tab)
    expect(getCell(slut, 0)).toBe('2027-06-30')
  })

  it('lägger till raderna som saknas sist, i samma steg', () => {
    const { stomme, kalla, nyckel, par, tab } = uppsattning()
    const plan = planeraUppdatering(stomme, kalla, nyckel, par, { skrivTomma: false })
    const svar = tillampaUppdatering(tab, plan, { farg: null, nyaRader: { kalla, nyckel } }, 'nya.csv')
    expect(svar).toEqual({ celler: 1, rader: 1 })
    expect(stomme.rowCount).toBe(4)
    expect(getCell(stomme.columns[0]!, 3)).toBe('petra')
    expect(getCell(stomme.columns[1]!, 3)).toBe('2027-12-31')
    expect(tab.history).toHaveLength(1)

    undo(tab)
    expect(stomme.rowCount).toBe(3)
    expect(getCell(stomme.columns[1]!, 0)).toBe('2026-12-31')
    redo(tab)
    expect(stomme.rowCount).toBe(4)
    expect(getCell(stomme.columns[0]!, 3)).toBe('petra')
  })

  it('gör ingenting när planen är tom', () => {
    const { stomme, kalla, nyckel, tab } = uppsattning()
    const plan = planeraUppdatering(stomme, kalla, nyckel, [], { skrivTomma: false })
    expect(tillampaUppdatering(tab, plan, { farg: 4, nyaRader: null }, 'nya.csv')).toEqual({ celler: 0, rader: 0 })
    expect(tab.history).toHaveLength(0)
  })
})
