import { describe, expect, it } from 'vitest'
import { createColumn, setCell } from '../../src/core/frame/column.js'
import { automatcha, namnLika } from '../../src/ui/automatch.js'

function kol(namn: string, varden: string[]) {
  const c = createColumn(namn, varden.length)
  varden.forEach((v, i) => setCell(c, i, v))
  return { col: c, rader: varden.map((_, i) => i) }
}
const mail = Array.from({ length: 8 }, (_, i) => `p${i}@x.se`)
const namn = ['Anna', 'Erik', 'Maria', 'Johan', 'Åsa', 'Lars', 'Eva', 'Bo']

describe('automatcha', () => {
  it('parar på gemensamt innehåll även när namnen skiljer sig', () => {
    const par = automatcha(
      [kol('mail', mail), kol('GivenName', namn), kol('Enabled', Array(8).fill('True'))],
      [kol('Email', [...mail].reverse()), kol('name', namn), kol('is_active', Array(8).fill('True'))],
    )
    expect(par.filter((p) => p.grund === 'innehall').map((p) => [p.a, p.b])).toEqual(
      expect.arrayContaining([
        [0, 0],
        [1, 1],
      ]),
    )
    // Ja/nej-kolumner har för få olika värden för att räknas som innehåll.
    expect(par.find((p) => p.a === 2)).toBeUndefined()
  })
  it('faller tillbaka på liknande namn', () => {
    const par = automatcha([kol('Telefon', ['1', '2', '3'])], [kol('phone', ['9', '8', '7'])])
    expect(par).toEqual([{ a: 0, b: 0, grund: 'namn' }])
    expect(namnLika('E-post', 'email')).toBe(true)
    expect(namnLika('Surname', 'first_name')).toBe(false)
  })
})
