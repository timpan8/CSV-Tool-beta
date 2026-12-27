import { describe, expect, it, beforeEach } from 'vitest'
import { createFrame } from '../../src/core/frame/frame.js'
import { createColumn, setCell } from '../../src/core/frame/column.js'
import type { Profilsteg } from '../../src/core/ops/profil.js'
import {
  glomMinnet,
  laggTillGruppminne,
  laggTillKolumnminne,
  laggTillNamnvariant,
  laggTillPlatsminne,
  laggTillRadminnen,
  laggTillVerktygsregel,
  matchaMinne,
  minnet,
  minnesfilstext,
  normalisera,
  oversattSteg,
  filandel,
  stegForTyp,
  nyttMinne,
  valjMinne,
  minnen,
  aktivtMinneId,
  taBortMinne,
  uppdateraRadminne,
  saknadeNamn,
  taProv,
  tolkaMinnesfil,
  uppdateraKolumnminne,
  sorteringSomNamn,
  sorteringFor,
  sparaSortering,
  taBortSortering,
  filterSomNamn,
  filterFor,
  sparaFilter,
  taBortFilter,
  laggTillNamnbyte,
  uppdateraNamnbyte,
  taBortNamnbyte,
  namnbytenFor,
  kolumnMedNamn,
  varianterFor,
} from '../../src/state/minne.js'
import { nyTab, undo } from '../../src/state/store.js'
import { bytNamn } from '../../src/state/edits.js'

function frameAv(namn: string[]) {
  return createFrame('x.csv', namn.map((n) => createColumn(n, 1)), 1)
}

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

describe('Minnet: kolumnkontroll och plats', () => {
  beforeEach(() => glomMinnet())

  it('kräver exakt namn när posten säger det', () => {
    laggTillKolumnminne('email')
    const id = minnet.value.kolumner[0]!.id
    uppdateraKolumnminne(id, { exakt: true })
    expect(matchaMinne(fil()).kolumner).toHaveLength(0)
    uppdateraKolumnminne(id, { exakt: false })
    expect(matchaMinne(fil()).kolumner.map((c) => c.name)).toEqual(['Email'])
  })

  it('släpper bara igenom kolumner vars innehåll liknar provet', () => {
    const f = fil()
    const prov = taProv(f.columns[1]!)
    expect(prov.varden).toContain('test.user@test.com')
    laggTillKolumnminne('namn', prov)
    const id = minnet.value.kolumner[0]!.id
    uppdateraKolumnminne(id, { kravProv: true })
    // Kolumnen namn finns men innehåller inga e-postadresser ur provet.
    expect(matchaMinne(f).kolumner).toHaveLength(0)
    uppdateraKolumnminne(id, { namn: 'Email' })
    expect(matchaMinne(f).kolumner.map((c) => c.name)).toEqual(['Email'])
  })

  it('räknar ut ordningen ur platser och grupper', () => {
    const f = fil() // username, Email, namn
    laggTillPlatsminne('namn', 1)
    let traff = matchaMinne(f)
    expect(traff.ordning?.map((id) => f.columns.find((c) => c.id === id)!.name)).toEqual(['namn', 'username', 'Email'])
    glomMinnet()
    laggTillGruppminne(['namn', 'username'])
    traff = matchaMinne(f)
    expect(traff.ordning?.map((id) => f.columns.find((c) => c.id === id)!.name)).toEqual(['namn', 'username', 'Email'])
    glomMinnet()
    laggTillGruppminne(['username', 'Email'])
    expect(matchaMinne(f).ordning).toBeNull()
  })
})

describe('Minnet: namnvarianter', () => {
  beforeEach(() => glomMinnet())

  it('känner igen en kolumn under ett annat namn', () => {
    laggTillKolumnminne('Användarnamn')
    const f = fil()
    expect(saknadeNamn(f)).toEqual(['Användarnamn'])
    expect(laggTillNamnvariant('Användarnamn', 'username')).toBe(true)
    expect(laggTillNamnvariant('USERNAME', 'användarnamn')).toBe(false)
    expect(saknadeNamn(f)).toEqual([])
    expect(matchaMinne(f).kolumner.map((c) => c.name)).toEqual(['username'])
    // En tredje variant växer samma grupp.
    laggTillNamnvariant('sAMAccountName', 'username')
    expect(minnet.value.namn).toHaveLength(1)
    expect(minnet.value.namn[0]!.varianter).toEqual(['Användarnamn', 'username', 'sAMAccountName'])
  })

  it('kommer ihåg ett verktyg och översätter kolumnnamnet via namnvarianter', () => {
    const steg = { typ: 'stada', kolumner: ['Username'], stadning: 'trim' } satisfies Profilsteg
    expect(laggTillVerktygsregel({ ...steg }, 'auto')).toBe(true)
    expect(laggTillVerktygsregel({ ...steg }, 'auto')).toBe(false)
    const f = fil()
    // 'username' finns i filen (ungefärlig matchning på namnet).
    const traff = matchaMinne(f)
    expect(traff.verktyg).toHaveLength(1)
    expect(traff.verktyg[0]!.regel.lage).toBe('auto')
    // Saknas kolumnen blir steget null, tills en namnvariant pekar ut den.
    const bort = { typ: 'stada', kolumner: ['Användarnamn'], stadning: 'trim' } satisfies Profilsteg
    expect(oversattSteg(f, { ...bort })).toBeNull()
    laggTillNamnvariant('Användarnamn', 'username')
    expect(oversattSteg(f, { ...bort })).toEqual({ typ: 'stada', kolumner: ['username'], stadning: 'trim' })
  })
})

describe('Minnet: samma sorts fil, alla av typen, flera minnen', () => {
  beforeEach(() => glomMinnet())

  it('räknar andelen kolumnnamn som finns, och kräver åtta av tio', () => {
    const f = fil()
    expect(filandel(f, ['username', 'email', 'namn', 'telefon', 'adress'])).toBeCloseTo(0.6)
    expect(filandel(f, ['Username', 'EMAIL', 'namn'])).toBe(1)
    laggTillKolumnminne('namn', undefined, ['username', 'email', 'namn', 'telefon', 'adress'])
    const id = minnet.value.kolumner[0]!.id
    expect(matchaMinne(f).kolumner.map((c) => c.name)).toEqual(['namn'])
    uppdateraKolumnminne(id, { kravFil: true })
    expect(matchaMinne(f).kolumner).toEqual([])
    uppdateraKolumnminne(id, { fil: ['username', 'email', 'namn', 'Namn', 'telefon'] })
    expect(matchaMinne(f).kolumner.map((c) => c.name)).toEqual(['namn'])
  })

  it('riktar ett steg mot alla kolumner av en typ', () => {
    const f = fil()
    const steg = { typ: 'stada', kolumner: ['x'], stadning: 'trim' } satisfies Profilsteg
    expect(stegForTyp(f, steg, 'date')).toBeNull()
    const textsteg = stegForTyp(f, steg, 'text')
    expect(textsteg && textsteg.typ === 'stada' ? textsteg.kolumner : null).toEqual(['username', 'Email', 'namn'])
    expect(laggTillVerktygsregel(steg, 'foresla', 'text')).toBe(true)
    expect(matchaMinne(f).verktyg).toHaveLength(1)
  })

  it('håller flera minnen isär och byter aktivt', () => {
    laggTillKolumnminne('a')
    const forsta = aktivtMinneId.value
    const andra = nyttMinne('AD-export')
    expect(aktivtMinneId.value).toBe(andra)
    expect(minnet.value.kolumner).toEqual([])
    laggTillKolumnminne('b')
    valjMinne(forsta)
    expect(minnet.value.kolumner.map((k) => k.namn)).toEqual(['a'])
    expect(minnen().find((m) => m.id === andra)!.minne.kolumner.map((k) => k.namn)).toEqual(['b'])
    taBortMinne(andra)
    expect(minnen()).toHaveLength(1)
    taBortMinne(forsta)
    expect(minnen()).toHaveLength(1)
  })

  it('kräver alla värden på samma rad när posten säger det', () => {
    const f = fil()
    // Testuser + fel e-post står på olika rader: *något av* träffar två rader, *alla* ingen.
    expect(laggTillRadminnen([[{ namn: 'username', varde: 'Testuser' }, { namn: 'Email', varde: 'test.user@test.com' }]], true)).toBe(1)
    const id = minnet.value.rader[0]!.id
    expect([...matchaMinne(f).rader.keys()]).toEqual([0])
    uppdateraRadminne(id, [{ namn: 'username', varde: 'Testuser' }, { namn: 'Email', varde: 'anna@firma.se' }], true)
    expect([...matchaMinne(f).rader.keys()]).toEqual([])
    uppdateraRadminne(id, [{ namn: 'username', varde: 'Testuser' }, { namn: 'Email', varde: 'anna@firma.se' }], false)
    expect([...matchaMinne(f).rader.keys()]).toEqual([0, 1])
  })
})

describe('snabbsortering och snabbfilter', () => {
  it('sparar med kolumnnamn och hittar kolumnerna igen i en annan fil', () => {
    glomMinnet()
    const a = frameAv(['Namn', 'Ort', 'Belopp'])
    const sort = sorteringSomNamn(a, [
      { colId: a.columns[1]!.id, riktning: 'stigande' },
      { colId: a.columns[2]!.id, riktning: 'fallande' },
    ])
    expect(sparaSortering('Ort och belopp', sort)).toBe(true)
    expect(sparaSortering('Igen', sort)).toBe(false)
    const b = frameAv(['Belopp', 'Namn', 'Ort'])
    const nivaer = sorteringFor(b, minnet.value.sorteringar[0]!)
    expect(nivaer?.map((n) => n.colId)).toEqual([b.columns[2]!.id, b.columns[0]!.id])
    expect(sorteringFor(frameAv(['Namn']), minnet.value.sorteringar[0]!)).toBeNull()

    const filter = filterSomNamn(a, {
      koppling: 'alla',
      regler: [{ id: 'r1', colId: a.columns[1]!.id, operator: 'ar', varde: 'Lund' }],
    })
    expect(filter.regler[0]?.kolumn).toBe('Ort')
    expect(sparaFilter('Bara Lund', filter)).toBe(true)
    const f = filterFor(b, minnet.value.filter[0]!)
    expect(f?.regler[0]?.colId).toBe(b.columns[2]!.id)
    taBortSortering(minnet.value.sorteringar[0]!.id)
    taBortFilter(minnet.value.filter[0]!.id)
    expect(minnet.value.sorteringar).toHaveLength(0)
    expect(minnet.value.filter).toHaveLength(0)
  })
})

describe('Minnet: namnbyten', () => {
  beforeEach(() => glomMinnet())

  it('lägger in ett namnbyte, slår ihop byten till samma namn och vägrar byta till sig självt', () => {
    expect(laggTillNamnbyte(['Users'], 'Användare')).toBe(true)
    expect(minnet.value.namnbyten[0]!.lage).toBe('auto')
    // Samma gamla namn igen: inget nytt.
    expect(laggTillNamnbyte(['users'], 'användare')).toBe(false)
    // Ett annat gammalt namn till samma nya: regeln växer.
    expect(laggTillNamnbyte(['user_name'], 'Användare', 'foresla')).toBe(true)
    expect(minnet.value.namnbyten).toHaveLength(1)
    expect(minnet.value.namnbyten[0]!.fran).toEqual(['Users', 'user_name'])
    expect(laggTillNamnbyte(['Namn'], 'namn')).toBe(false)
    expect(laggTillNamnbyte([''], 'X')).toBe(false)
  })

  it('hittar kolumnen som ska byta namn, men inte när det nya namnet redan är taget', () => {
    laggTillNamnbyte(['Users', 'user_name'], 'Användare')
    const regel = minnet.value.namnbyten[0]!
    const a = frameAv(['USERS ', 'Email'])
    const traff = matchaMinne(a)
    expect(traff.namnbyten).toHaveLength(1)
    expect(traff.namnbyten[0]!.kolumn.name).toBe('USERS ')
    expect(traff.traffadePoster.has(regel.id)).toBe(true)
    // Det nya namnet finns redan: inget byts.
    expect(namnbytenFor(frameAv(['Users', 'Användare']))).toHaveLength(0)
    // Ingen av de gamla finns: inget byts.
    expect(namnbytenFor(frameAv(['Namn', 'Email']))).toHaveLength(0)
    expect(matchaMinne(frameAv(['Namn'])).traffadePoster.has(regel.id)).toBe(false)
  })

  it('räknar gammalt och nytt namn som samma kolumn i resten av Minnet', () => {
    laggTillNamnbyte(['Users'], 'Användare')
    expect(varianterFor(minnet.value, 'Users')).toEqual(['Users', 'Användare'])
    expect(varianterFor(minnet.value, 'Användare')).toEqual(['Användare', 'Users'])
    // En kolumnregel skriven mot det gamla namnet hittar kolumnen efter bytet.
    laggTillKolumnminne('Users')
    const efter = frameAv(['Användare', 'Email'])
    expect(kolumnMedNamn(efter, 'Users')?.name).toBe('Användare')
    expect(matchaMinne(efter).kolumner.map((c) => c.name)).toEqual(['Användare'])
    // Och kolumnen räknas inte som saknad.
    expect(saknadeNamn(efter)).toEqual([])
  })

  it('byter namnet i filen som ett ångringsbart steg', () => {
    const tab = nyTab(frameAv(['Users', 'Email']))
    expect(bytNamn(tab, tab.frame.columns[0]!, 'Användare')).toBe('Användare')
    expect(tab.frame.columns[0]!.name).toBe('Användare')
    // Upptaget namn görs unikt; samma namn ändrar inget.
    expect(bytNamn(tab, tab.frame.columns[0]!, 'Email')).toBe('Email (2)')
    expect(bytNamn(tab, tab.frame.columns[0]!, 'Email (2)')).toBeNull()
    undo(tab)
    undo(tab)
    expect(tab.frame.columns[0]!.name).toBe('Users')
  })

  it('ändrar, tar bort och överlever en resa via fil', () => {
    laggTillNamnbyte(['Users'], 'Användare')
    const id = minnet.value.namnbyten[0]!.id
    uppdateraNamnbyte(id, { fran: ['Users', ' user '], lage: 'foresla' })
    expect(minnet.value.namnbyten[0]).toEqual({ id, fran: ['Users', 'user'], till: 'Användare', lage: 'foresla' })
    const text = minnesfilstext()
    glomMinnet()
    expect(minnet.value.namnbyten).toHaveLength(0)
    const last = tolkaMinnesfil(text)
    expect(last?.namnbyten).toEqual([{ id, fran: ['Users', 'user'], till: 'Användare', lage: 'foresla' }])
    // Utan läge i filen blir det automatiskt, som är standarden för namnbyten.
    const utan = tolkaMinnesfil(JSON.stringify({ format: 'csv-verkstan-minne', version: 2, minne: { namnbyten: [{ fran: ['A'], till: 'B' }] } }))
    expect(utan?.namnbyten[0]?.lage).toBe('auto')
    laggTillNamnbyte(['Users'], 'Användare')
    uppdateraNamnbyte(minnet.value.namnbyten[0]!.id, { till: '' })
    expect(minnet.value.namnbyten).toHaveLength(0)
    laggTillNamnbyte(['Users'], 'Användare')
    taBortNamnbyte(minnet.value.namnbyten[0]!.id)
    expect(minnet.value.namnbyten).toHaveLength(0)
  })
})
