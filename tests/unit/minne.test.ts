import { describe, expect, it, beforeEach } from 'vitest'
import { createFrame } from '../../src/core/frame/frame.js'
import { createColumn, setCell } from '../../src/core/frame/column.js'
import {
  glomMinnet,
  laggTillKolumnminne,
  laggTillRadminnen,
  matchaMinne,
  minnet,
  minnesfilstext,
  normalisera,
  tolkaMinnesfil,
} from '../../src/state/minne.js'

function fil() {
  const rader = [
    ['Testuser', 'test.user@test.com', 'Test User'],
    ['anna', 'anna@firma.se', 'Anna'],
    ['TESTUSER2', 'x@y.se', 'Två'],
    ['bo', 'Test.User@Test.com', 'Bo med fel e-post'],
  ]
  const columns = ['username', 'Email', 'namn'].map((namn, k) => {
    const col = createColumn(namn, rader.length)
    rader.forEach((rad, r) => setCell(col, r, rad[k]!))
    return col
  })
  return createFrame('test.csv', columns, rader.length)
}

describe('Minnet', () => {
  beforeEach(() => glomMinnet())

  it('normaliserar skiftläge och blanksteg', () => {
    expect(normalisera('  Test  User ')).toBe('test user')
  })

  it('känner igen en rad när något av värdena stämmer', () => {
    laggTillRadminnen([
      [
        { namn: 'username', varde: 'testuser' },
        { namn: 'email', varde: 'test.user@test.com' },
      ],
    ])
    const traff = matchaMinne(fil())
    // Rad 0 via båda, rad 3 via e-posten (annat skiftläge), inte anna eller testuser2.
    expect([...traff.rader.keys()].sort()).toEqual([0, 3])
  })

  it('slår ihop dubbletter och tomma värden', () => {
    expect(laggTillRadminnen([[{ namn: 'username', varde: 'a' }]])).toBe(1)
    expect(laggTillRadminnen([[{ namn: 'Username', varde: ' A ' }]])).toBe(0)
    expect(laggTillRadminnen([[{ namn: 'username', varde: '  ' }]])).toBe(0)
    expect(minnet.value.rader).toHaveLength(1)
  })

  it('hittar kolumner på namnet, oavsett skiftläge', () => {
    expect(laggTillKolumnminne('EMAIL')).toBe(true)
    expect(laggTillKolumnminne('email')).toBe(false)
    const traff = matchaMinne(fil())
    expect(traff.kolumner.map((c) => c.name)).toEqual(['Email'])
  })

  it('överlever en resa via fil', () => {
    laggTillRadminnen([[{ namn: 'username', varde: 'testuser' }]])
    laggTillKolumnminne('adress')
    const text = minnesfilstext()
    glomMinnet()
    const last = tolkaMinnesfil(text)
    expect(last?.rader).toHaveLength(1)
    expect(last?.kolumner.map((k) => k.namn)).toEqual(['adress'])
    expect(tolkaMinnesfil('{"hej": 1}')).toBeNull()
    expect(tolkaMinnesfil('inte json')).toBeNull()
  })
})
