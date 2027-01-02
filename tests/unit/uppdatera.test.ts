import { describe, expect, it } from 'vitest'
import { createColumn, intern } from '../../src/core/frame/column.js'
import { createFrame } from '../../src/core/frame/frame.js'
import type { Frame } from '../../src/core/types.js'
import type { Matchningspar } from '../../src/core/ops/match.js'
import { foreslaUppdateringspar, planeraUppdatering } from '../../src/core/ops/uppdatera.js'

function frameOf(namn: string, headers: string[], rows: string[][]): Frame {
  const cols = headers.map((h) => createColumn(h, rows.length))
  rows.forEach((row, r) => {
    row.forEach((v, c) => {
      cols[c]!.codes[r] = intern(cols[c]!, v)
    })
  })
  return createFrame(namn, cols, rows.length)
}

const stomme = frameOf(
  'användare.csv',
  ['Användarnamn', 'Namn', 'Slutdatum'],
  [
    ['anna', 'Anna Karlsson', '2026-12-31'],
    ['erik', 'Erik Öberg', '2026-06-30'],
    ['asa', 'Åsa Öhman', ''],
    ['nils', 'Nils Ödman', '2027-01-31'],
    ['', 'Utan namn', '2027-03-31'],
  ],
)

const uppdatering = frameOf(
  'nya-slutdatum.csv',
  ['Username', 'Slutdatum', 'Avdelning'],
  [
    ['ANNA', '2027-06-30', 'IT'],
    ['erik', '2026-06-30', 'Ekonomi'],
    ['asa', '2026-09-30', ''],
    ['nils', '', 'HR'],
    ['petra', '2027-12-31', 'IT'],
  ],
)

const nyckel: Matchningspar[] = [
  { vansterColId: stomme.columns[0]!.id, hogerColId: uppdatering.columns[0]!.id, typ: 'oberoende' },
]
const slutdatum = { malColId: stomme.columns[2]!.id, kallColId: uppdatering.columns[1]!.id }

describe('planeraUppdatering', () => {
  it('ändrar bara de matchade celler som skiljer sig', () => {
    const plan = planeraUppdatering(stomme, uppdatering, nyckel, [slutdatum], { skrivTomma: false })
    // anna (skiftläge struntas i), asa: nya värden. erik: lika. nils: tom hoppas över.
    expect(plan.kolumner[0]!.celler).toEqual([
      { rad: 0, fore: '2026-12-31', efter: '2027-06-30' },
      { rad: 2, fore: '', efter: '2026-09-30' },
    ])
    expect(plan.andradeCeller).toBe(2)
    expect(plan.andradeRader).toBe(2)
    expect(plan.lika).toBe(1)
    expect(plan.hoppadeTomma).toBe(1)
    // Raden utan nyckel i stommen rörs inte och räknas som utan uppdatering.
    expect(plan.utanUppdatering).toBe(1)
    expect(plan.tommaNycklar).toBe(1)
    // petra finns bara i uppdateringen.
    expect(plan.nyaRader).toEqual([4])
  })

  it('kan tömma celler när man ber om det', () => {
    const plan = planeraUppdatering(stomme, uppdatering, nyckel, [slutdatum], { skrivTomma: true })
    expect(plan.kolumner[0]!.celler.map((c) => c.rad)).toEqual([0, 2, 3])
    expect(plan.hoppadeTomma).toBe(0)
  })

  it('tar den första träffen när en rad matchar flera, och säger det', () => {
    const dubbel = frameOf(
      'dubbel.csv',
      ['Username', 'Slutdatum'],
      [
        ['anna', '2027-01-01'],
        ['anna', '2027-02-02'],
      ],
    )
    const plan = planeraUppdatering(
      stomme,
      dubbel,
      [{ vansterColId: stomme.columns[0]!.id, hogerColId: dubbel.columns[0]!.id, typ: 'oberoende' }],
      [{ malColId: stomme.columns[2]!.id, kallColId: dubbel.columns[1]!.id }],
      { skrivTomma: false },
    )
    expect(plan.flera).toBe(1)
    expect(plan.kolumner[0]!.celler).toEqual([{ rad: 0, fore: '2026-12-31', efter: '2027-01-01' }])
  })

  it('ger ingen ändring utan nyckel', () => {
    const plan = planeraUppdatering(stomme, uppdatering, [], [slutdatum], { skrivTomma: false })
    expect(plan.andradeCeller).toBe(0)
    expect(plan.nyaRader).toEqual([])
  })
})

describe('foreslaUppdateringspar', () => {
  it('parar kolumner med samma namn, utom nyckeln', () => {
    const par = foreslaUppdateringspar(stomme, uppdatering, nyckel)
    expect(par).toEqual([slutdatum])
  })

  it('parar synonymer som Namn och Name', () => {
    const kalla = frameOf('k.csv', ['Username', 'Name'], [['anna', 'A']])
    const par = foreslaUppdateringspar(stomme, kalla, [
      { vansterColId: stomme.columns[0]!.id, hogerColId: kalla.columns[0]!.id, typ: 'oberoende' },
    ])
    expect(par).toEqual([{ malColId: stomme.columns[1]!.id, kallColId: kalla.columns[1]!.id }])
  })
})
