import { expect, test, type Locator, type Page } from '@playwright/test'
import { type Jobb, klickaOppnaOmFragad, oppnaBadaOmFragade, oppnaJobb } from './hjalp.js'

/** Öppnar båda exempelfilerna som två flikar. */
async function oppnaParet(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna två filer att slå ihop' }).click()
  await oppnaBadaOmFragade(page)
  // Orderfliken blir aktiv sist; gå tillbaka till kundfilen.
  await page.locator('.flik__namn', { hasText: 'exempel-kunder.csv' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

const vy = (page: Page) => page.locator('.slaihop')

/** Öppnar Hämta kolumner: via jobbkortet med två filer, annars via paletten. */
const oppnaVyn = async (page: Page) => {
  if ((await page.locator('.flik').count()) >= 2) {
    await oppnaJobb(page, 'Hämta kolumner' as Jobb)
  } else {
    await page.keyboard.press('Control+k')
    await page.getByPlaceholder('Vad vill du göra?').fill('Slå ihop med')
    await page.keyboard.press('Enter')
  }
  await expect(vy(page)).toBeVisible()
}

/** Siffrorna överst: träffar, saknade och rader som bara finns i den andra filen. */
const tal = (page: Page) => page.locator('.slaihop__tal')
const stomme = (page: Page) => page.getByLabel('Stomme')
const nasta = (page: Page) => page.getByRole('button', { name: /^Nästa/ })
const steg = (page: Page, nr: 1 | 2 | 3) => page.locator('.stegrad__knapp').nth(nr - 1)

/** Går till steg 3, där resultatet och knappen som kör finns. */
async function tillResultat(page: Page) {
  await nasta(page).click()
  await nasta(page).click()
  await expect(kor(page)).toBeVisible()
}

/** Kolumnparet i railen: selects i ordningen vänster, höger, (höger 2), jämförelse. */
const parrad = (page: Page) => page.locator('.slaihop__par').first()

const kor = (page: Page) => page.getByRole('button', { name: 'Hämta kolumnerna', exact: true })

/**
 * Ställer paret på Namn ↔ Name.
 *
 * Förslaget provar numera alla kolumnpar och väljer det som ger flest
 * träffar, vilket för exempelparet är E-post ↔ mail. De tester som handlar om
 * namnmatchningens siffror ställer därför in paret själva i stället för att
 * luta sig mot förvalet.
 */
const valjNamnpar = async (page: Page) => {
  await parrad(page).locator('select').nth(0).selectOption({ label: 'Namn' })
  await parrad(page).locator('select').nth(1).selectOption({ label: 'Name' })
}

test('erbjuder en filväljare när den andra filen saknas', async ({ page }) => {
  // Förr var det här en återvändsgränd: en ruta som sa "öppna den andra filen
  // först" med Stäng som enda knapp.
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await oppnaVyn(page)

  await expect(vy(page)).toContainText('Öppna filen du vill slå ihop med')
  await expect(page.getByRole('button', { name: 'Öppna fil…' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Öppna exempelparet' })).toBeVisible()
  await expect(nasta(page)).toHaveCount(0)

  // Och exempelparet tar en hela vägen fram utan att lämna vyn.
  await page.getByRole('button', { name: 'Öppna exempelparet' }).click()
  await oppnaBadaOmFragade(page, 3)
  await expect(nasta(page)).toBeVisible()
})

test('föreslår det kolumnpar som faktiskt ger flest träffar', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)

  /*
   * Namn ↔ Name är det par rubrikerna pekar ut, och det var förr förslaget.
   * Men E-post ↔ mail matchar tio rader mot åtta — Carl-Johan Nilsson står
   * med bindestreck i den ena filen och utan i den andra, och hittas bara via
   * adressen. Förslaget provar därför alla par mot varandra och tar det som
   * matchar bäst. Etiketterna asserteras, inte selectens värde mot sig själv.
   */
  await expect(parrad(page).locator('select').nth(0).locator('option:checked')).toHaveText('E-post')
  await expect(parrad(page).locator('select').nth(1).locator('option:checked')).toHaveText('mail')
  await expect(vy(page)).toContainText('Vald åt dig: det par som ger flest träffar.')

  const siffror = tal(page)
  await expect(siffror).toContainText(/10 av 16\s*rader i exempel-kunder\.csv hittar sin rad i exempel-order\.csv/)
  await expect(siffror).toContainText('saknas i exempel-order.csv')

  // Och namnparet går att välja för hand, med sitt eget facit: åtta kunder
  // har en order med samma namn.
  await valjNamnpar(page)
  await expect(siffror).toContainText('8 av 16')
})

test('räknar kardinalitet och tomma nycklar före körningen', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // Erik har två order: en kundrad matchar flera, och valet för vad som ska
  // hända då dyker upp bara när det faktiskt finns flerträffar.
  await expect(vy(page)).toContainText(/När en rad matchar flera \(1 gör det\)/)
  await expect(page.getByRole('radio', { name: 'En rad per träff' })).toBeVisible()
  // ORD-1011 saknar namn och kan aldrig matcha: den står bland raderna som
  // bara finns i orderfilen.
  await expect(tal(page)).toContainText('finns bara i exempel-order.csv')
  await expect(page.locator('.slaihop__fot')).toContainText('matchar flera och behöver ett val')
})

test('visar båda källfilerna, och nyckeln främst i filen man hämtar ur', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // Steg 1: båda filerna sida vid sida under regeln, med regelns kolumner märkta.
  const prov = page.getByRole('button', { name: /Titta i filerna/ })
  if ((await prov.getAttribute('aria-expanded')) !== 'true') await prov.click()
  const filer = page.locator('.filprov__fil')
  await expect(filer).toHaveCount(2)
  await expect(filer.nth(0)).toContainText('exempel-kunder.csv')
  await expect(filer.nth(1)).toContainText('exempel-order.csv')
  await expect(filer.nth(0).locator('.filprov__th--regel')).toContainText('Namn')
  await expect(filer.nth(1).locator('.filprov__th--regel')).toContainText('Name')
  // Och raderna är filens egna.
  await expect(filer.nth(0)).toContainText('Anna Karlsson')
  await expect(filer.nth(1)).toContainText('ORD-1001')

  // Steg 2: filen man hämtar ur, med nyckeln först — inte där den råkar stå.
  await nasta(page).click()
  const hogerfil = page.locator('.slaihop__kort--ruta .ruta')
  await expect(hogerfil.locator('th').first()).toContainText('Name')
  await expect(hogerfil.locator('th').first()).toContainText('nyckel')
  await expect(hogerfil).toContainText('ORD-1001')
})

test('visar den normaliserade nyckeln när den skiljer sig från värdet', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // ERIK ÖBERG jämförs som "erik öberg" — det är hela skillnaden mellan
  // jämförelsetyperna, och den syns ingen annanstans.
  // Filprovet ligger i steg två, där man väljer vad som hämtas.
  await nasta(page).click()
  const hogerfil = page.locator('.slaihop__kort--ruta .ruta')
  await expect(hogerfil.locator('.fortab__norm', { hasText: 'erik öberg' }).first()).toBeVisible()

  // Med teckenexakt jämförelse normaliseras ingenting, så raden försvinner.
  await page.getByRole('button', { name: '← Tillbaka' }).click()
  await parrad(page).locator('select').last().selectOption({ label: 'Teckenexakt' })
  await nasta(page).click()
  await expect(hogerfil.locator('.fortab__norm')).toHaveCount(0)
})

test('visar hur raderna paras ihop, och vilka som blev utan', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)

  await valjNamnpar(page)
  const paren = page.locator('.slaihop__kort--ruta .ruta')
  await expect(paren).toContainText('Så här paras de')
  // Ett riktigt par ur filerna, inte en siffra.
  await expect(paren.locator('.slaihop__paret', { hasText: 'Anna Karlsson' })).toContainText(
    'ORD-1001',
  )
  // Och de som inte hittade någon står med sitt skäl.
  await expect(paren.locator('.slaihop__ingen').first()).toBeVisible()

  // Byter man jämförelse ändras paren medan man tittar. Carl-Johan Nilsson
  // står som "Carl-Johan Nilsson" i kundfilen men saknas i orderfilen på
  // namn — via e-post hittar han sin order.
  await parrad(page).locator('select').nth(0).selectOption({ label: 'E-post' })
  await parrad(page).locator('select').nth(1).selectOption({ label: 'mail' })
  await expect(paren.locator('.slaihop__paret').first()).toContainText('@')
})

test('visar resultatet med sömmen först och tomma celler synliga', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  await tillResultat(page)
  const resultat = page.locator('.slaihop__kort--resultat .ruta')
  await expect(resultat).toContainText('Så här blir resultatet')
  // Nyckeln först, sedan de hämtade kolumnerna — inte filens egen ordning.
  await expect(resultat.locator('th').nth(0)).toHaveText('Namn')
  await expect(resultat.locator('th').nth(1)).toHaveText('Order')
  // En rad utan partner märks i de hämtade kolumnerna — men bara där, och
  // bara när partnern saknades. En cell som är tom för att värdet var tomt
  // är något annat och ska inte se likadan ut.
  const utan = resultat.locator('.fortab__utan')
  await expect(utan.first()).toBeVisible()
  await expect(utan.first()).toHaveAttribute('title', 'Raden hittade ingen partner')
  // Nyckelkolumnen är aldrig märkt — den kom ur vänsterfilen och finns alltid.
  await expect(resultat.locator('tbody tr').first().locator('td').first()).not.toHaveClass(
    /fortab__utan/,
  )

  // Prefixet, som väljs i steg två, syns i rubrikerna utan att något körs.
  await page.getByRole('button', { name: '← Tillbaka' }).click()
  await page.locator('.slaihop summary', { hasText: 'Fler val' }).click()
  await page.getByPlaceholder('t.ex. exempel-order.csv – ').fill('o–')
  await nasta(page).click()
  await expect(resultat.locator('th').nth(1)).toHaveText('o–Order')
})

test('slår ihop till en ny flik där omatchade rader finns kvar tomma', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await tillResultat(page)
  await kor(page).click()

  await expect(page.locator('.flik')).toHaveCount(3)
  await expect(page.locator('.statusrad')).toContainText('16 rader')

  // Kundfilens kolumner först, orderkolumnerna efter.
  // Radnummerrutan är rutnätets kolumn 1 — den rubricerar radnumren — så
  // filens första egna kolumn ligger på index 1.
  const rubriker = page.getByRole('columnheader')
  await expect(rubriker.nth(1)).toContainText('Kundnr')
  await expect(page.getByRole('columnheader', { name: /Summa/ })).toBeVisible()

  // Anna fick sin ordersumma. Hon står två gånger i kundfilen, så samma
  // order hamnar på båda raderna — det är just det "används av flera" räknar.
  await expect(page.getByRole('gridcell', { name: '2 400,00', exact: true })).toHaveCount(2)
  await expect(page.getByRole('gridcell', { name: 'ORD-1001', exact: true })).toHaveCount(2)

  // Carl-Johan har ingen order och står kvar med tomma orderceller — och de
  // är märkta som frånvarande, inte som tomma. Skillnaden syns i den färdiga
  // fliken och inte bara i förhandsvisningen.
  await expect(page.getByRole('gridcell', { name: 'Carl-Johan Nilsson', exact: true })).toBeVisible()
  await expect(page.getByRole('gridcell', { name: 'ORD-1008', exact: true })).toHaveCount(0)
  await expect(page.locator('.rutnat__cell--utfylld').first()).toBeVisible()
})

test('alla rader ur båda filerna tar med de omatchade orderraderna', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // Utgångsläget: 16 kunder, 8 matchar, 6 orderrader finns bara i orderfilen.
  const siffror = tal(page)
  await expect(siffror).toContainText('8 av 16')
  await expect(siffror).toContainText(/6\s*finns bara i exempel-order\.csv/)
  await tillResultat(page)
  await expect(page.locator('.slaihop__fot')).toContainText('Resultatet får 16 rader')

  // Omfattningen väljs i steg två.
  await page.getByRole('button', { name: '← Tillbaka' }).click()
  await page.getByRole('radio', { name: 'Alla rader ur båda filerna' }).click()

  // Nyckelkolumnen kryssas i, annars går de raderna inte att känna igen.
  await expect(page.getByRole('checkbox', { name: /^Name/ })).toBeChecked()
  const kort = page.locator('.slaihop__kort').first()
  await expect(kort).toContainText('Nyckelkolumnen följer med automatiskt')
  await expect(kort).toContainText('6 rader ur exempel-order.csv följer med sist')

  // Förhandsvisningen av paren visar det man just slog på.
  await page.getByRole('button', { name: '← Tillbaka' }).click()
  await expect(page.locator('.slaihop__paret--bara').first()).toBeVisible()

  // Och siffrorna säger vad som faktiskt kommer med, innan man klickar.
  await tillResultat(page)
  await expect(page.locator('.slaihop__fot')).toContainText('Resultatet får 22 rader')
  await kor(page).click()
  await expect(page.locator('.statusrad')).toContainText('22 rader')
  // ORD-1008 saknade kund och föll bort förut — nu finns den.
  await expect(page.getByRole('gridcell', { name: 'ORD-1008', exact: true })).toHaveCount(1)
  // Kundkolumnerna på den raden är frånvarande, inte tomma.
  await expect(page.locator('.rutnat__cell--utfylld').first()).toBeVisible()
})

test('Träff-kolumnen skiljer på ingen träff och bara i den andra filen', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)
  await page.getByRole('checkbox', { name: 'Ta med dem ändå, som egna rader sist' }).check()
  await tillResultat(page)
  await kor(page).click()

  // Filtrera fram raderna som bara finns i orderfilen.
  await page.getByRole('button', { name: /^Filter/ }).click()
  await page.getByRole('button', { name: '＋ Lägg till regel' }).click()
  const regel = page.locator('.regel').first()
  await regel.locator('select').first().selectOption({ label: 'Träff' })
  await regel.locator('.regel__varde').first().fill('bara i den andra filen')
  await expect(page.locator('.statusrad')).toContainText('6 av 22 rader')
})

test('sortering på Träff går från lyckad till helt utan partner', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await page.getByRole('checkbox', { name: 'Ta med dem ändå, som egna rader sist' }).check()
  await tillResultat(page)
  await kor(page).click()

  await page.getByRole('button', { name: 'Sortera på Träff' }).click()
  const varden = await page.evaluate(() => {
    const rubriker = [...document.querySelectorAll('.rubrik')]
    const i = rubriker.findIndex(
      (r) => r.querySelector('.rubrik__namn span')?.textContent === 'Träff',
    )
    return [...document.querySelectorAll('.rutnat__rad')].map((rad) =>
      (rad.querySelectorAll('.rutnat__cell')[i]?.textContent ?? '').trim(),
    )
  })
  // Bokstavsordningen hade lagt ”bara i den andra filen” först. Ordningen som
  // betyder något är den kolumnen berättar.
  expect(varden[0]).toBe('träff')
  expect(varden[varden.length - 1]).toBe('bara i den andra filen')
  // Och varje sort ligger samlad: ingen blandning.
  const grupper = varden.filter((v, i) => v !== varden[i - 1])
  expect(grupper).toEqual([...new Set(varden)])
})

test('förhandsvisningen och körningen är eniga om radantalet', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // Rutan säger vad hela resultatet blir, inte bara vad den visar.
  await tillResultat(page)
  const resultat = page.locator('.slaihop__kort--resultat .ruta')
  await expect(resultat).toContainText('av 16 rader')

  // Flerträffsvalet står i steg ett; stegraden tar en dit och tillbaka.
  await steg(page, 1).click()
  await page.getByRole('radio', { name: 'En rad per träff' }).click()
  await steg(page, 3).click()
  // Erik Öberg har två order, så resultatet får en rad mer än kundfilen —
  // och det ska stå i rutan innan man kör.
  await expect(resultat).toContainText('av 17 rader')

  await kor(page).click()
  await expect(page.locator('.statusrad')).toContainText('17 rader')
  await expect(page.getByRole('gridcell', { name: 'Erik Öberg', exact: true })).toHaveCount(2)
})

test('matchning på e-post ger fler träffar än på namn', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  // Namnnyckelns facit först, så att jämförelsen efter bytet är en riktig
  // jämförelse och inte samma delsträng två gånger.
  await expect(tal(page)).toContainText('8 av 16')

  await parrad(page).locator('select').nth(0).selectOption({ label: 'E-post' })
  await parrad(page).locator('select').nth(1).selectOption({ label: 'mail' })

  // E-postadresserna är skrivna likadant i båda filerna, så Zlatan Ekk och
  // Ängström Ida hittar sin kund trots de felskrivna namnen: tio i stället
  // för åtta.
  await expect(tal(page)).toContainText('10 av 16')
  await tillResultat(page)
  await kor(page).click()
  await expect(page.locator('.flik')).toHaveCount(3)
})

test('varnar när nästan inget matchar', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)

  // Kundnummer mot ordernummer hör inte ihop alls.
  await parrad(page).locator('select').nth(0).selectOption({ label: 'Kundnr' })
  await parrad(page).locator('select').nth(1).selectOption({ label: 'Order' })

  await expect(nasta(page)).toBeDisabled()
  await expect(vy(page)).toContainText('Inte en enda rad matchar')
})

test('byt håll gör den andra filen till stomme', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await expect(stomme(page).locator('option:checked')).toHaveText(/exempel-kunder/)
  // Siffrorna räknas från stommens håll: kundfilen har 16 rader.
  await expect(tal(page)).toContainText(/av 16\s*rader i exempel-kunder\.csv/)

  await page.getByRole('button', { name: 'Byt håll' }).click()

  // Nu är orderfilen stommen — 14 rader.
  await expect(stomme(page).locator('option:checked')).toHaveText(/exempel-order/)
  await expect(tal(page)).toContainText(/av 14\s*rader i exempel-order\.csv/)
  await tillResultat(page)
  await kor(page).click()
  await expect(page.locator('.statusrad')).toContainText('14 rader')
})

test('alla inställningar syns utan att rulla, även på en liten skärm', async ({ page }) => {
  /*
   * Det här är buggen som blev rapporterad: "Slå ihop verkar inte fungera
   * alls nu. Det finns inga filter osv."
   *
   * Inställningarna låg i en 260 px-rail som rymde 870 px innehåll. Allt från
   * *Kolumner att hämta* och nedåt hamnade under vikkanten i en panel som inte
   * såg ut att gå att rulla — så halva verktyget var osynligt. På en 720 px
   * hög skärm låg namnprefixet 400 px nedanför fönsterkanten.
   */
  await page.setViewportSize({ width: 1280, height: 720 })
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)

  const hojd = 720
  const inomFonstret = async (kontroll: Locator) => {
    const lada = await kontroll.boundingBox()
    expect(lada, 'kontrollen ska finnas').not.toBeNull()
    expect(lada!.y).toBeGreaterThanOrEqual(0)
    expect(lada!.y + lada!.height).toBeLessThanOrEqual(hojd)
  }

  // Steg 1: filerna, regeln och flerträffsvalet.
  for (const kontroll of [
    stomme(page),
    page.getByRole('button', { name: 'Byt håll' }),
    parrad(page).locator('select').first(),
    page.getByRole('radio', { name: 'En rad per träff' }),
    nasta(page),
  ]) {
    await inomFonstret(kontroll)
  }

  // Steg 2: omfattning, kolumner att hämta och prefixet under Fler val.
  await nasta(page).click()
  await page.locator('.slaihop summary', { hasText: 'Fler val' }).click()
  for (const kontroll of [
    page.getByRole('radio', { name: 'Alla rader ur båda filerna' }),
    page.getByRole('checkbox', { name: /^Summa/ }),
    page.getByPlaceholder(/t\.ex\./),
    nasta(page),
  ]) {
    await inomFonstret(kontroll)
  }

  // Steg 3: knappen som kör, och en resultatruta med användbar höjd.
  await nasta(page).click()
  await inomFonstret(kor(page))
  for (const ruta of await page.locator('.slaihop .ruta').all()) {
    const lada = (await ruta.boundingBox())!
    expect(lada.height).toBeGreaterThan(90)
  }
})

test('Escape stänger vyn', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await page.keyboard.press('Escape')
  await expect(vy(page)).toHaveCount(0)
  await expect(page.locator('.rutnat')).toBeVisible()
})

test('siffrorna hittar paret som den vanliga jämförelsen missar', async ({ page }) => {
  // Organisationsnumren är samma siffror skrivna på två sätt. Provningen kör
  // tre jämförelser, så paret hittas — och jämförelsen ställs in åt en.
  const csv = ['Orgnr;Bonus', '556677-8899;100', '991122-3344;200', ''].join('\r\n')

  await page.goto('/')
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'vanster.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(['Kund;Nummer', 'Alfa;5566778899', 'Beta;9911223344', ''].join('\r\n'), 'utf8'),
  })
  await klickaOppnaOmFragad(page)
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'hoger.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv, 'utf8'),
  })
  await klickaOppnaOmFragad(page)
  await page.locator('.flik__namn', { hasText: 'vanster.csv' }).click()
  await oppnaVyn(page)

  await expect(parrad(page).locator('select').nth(0).locator('option:checked')).toHaveText('Nummer')
  await expect(parrad(page).locator('select').nth(1).locator('option:checked')).toHaveText('Orgnr')
  await expect(parrad(page).locator('select').last().locator('option:checked')).toHaveText(
    'Bara siffror',
  )
  await expect(tal(page)).toContainText(/2 av 2\s*rader/)
})

test('två filer utan ett enda gemensamt värde får inget förslag, och det sägs', async ({ page }) => {
  /*
   * Förut föll förslaget tillbaka på rubriknamnen och sa att paret "också är
   * det som matchar bäst" — med noll träffar. Sedan gav ＋ Lägg till
   * kolumnpar första kolumnen i varje fil, vilket också matchade noll.
   */
  await page.goto('/')
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'grupper.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(['Namn;Kod', 'GRP-Ekonomi;E1', 'GRP-IT;I1', ''].join('\r\n'), 'utf8'),
  })
  await klickaOppnaOmFragad(page)
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'anvandare.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(['Namn;Kod', 'Anna;A9', 'Bo;B9', ''].join('\r\n'), 'utf8'),
  })
  await klickaOppnaOmFragad(page)
  await page.locator('.flik__namn', { hasText: 'grupper.csv' }).click()
  await oppnaVyn(page)

  // Inget par alls, och skälet står i klartext.
  await expect(page.locator('.slaihop__par')).toHaveCount(0)
  await expect(vy(page)).toContainText('Inget kolumnpar hittar en enda gemensam rad')
  await expect(vy(page)).toContainText('tre jämförelser')

  // Väljer man ändå ett par säger vyn att det ger noll — förut gick just den
  // siffran fram utan ett ord.
  await page.getByRole('button', { name: 'Lägg till ett par till' }).click()
  await expect(tal(page)).toContainText(/0 av 2\s*rader/)
  await expect(vy(page)).toContainText('Inte en enda rad matchar')
})

test('namn mot förnamn + efternamn matchar över två högerkolumner', async ({ page }) => {
  const csv = [
    'Fornamn;Efternamn;Rabatt',
    'Karlsson;Anna;10',
    'erik;öberg;5',
    'Åsa;;7',
    '',
  ].join('\r\n')

  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')

  await page.locator('input[type=file]').first().setInputFiles({
    name: 'namndelar.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv, 'utf8'),
  })
  await klickaOppnaOmFragad(page)
  await page.locator('.flik__namn', { hasText: 'exempel-kunder.csv' }).click()

  await oppnaVyn(page)

  // Varken rubrikerna eller värdena hör ihop rakt av — Karlsson är inte Anna
  // Karlsson — så provningen hittar inget par, och säger det.
  await expect(vy(page)).toContainText('Inget kolumnpar hittar en enda gemensam rad')
  await page.getByRole('button', { name: 'Lägg till ett par till' }).click()

  await parrad(page).locator('select').nth(0).selectOption({ label: 'Namn' })
  await parrad(page).locator('select').nth(1).selectOption({ label: 'Fornamn' })
  await parrad(page).locator('select').last().selectOption({ label: 'Namn mot förnamn + efternamn' })

  // Utan den andra kolumnen kan matchningen inte köras, och det sägs rakt ut.
  await expect(vy(page)).toContainText('saknar sin andra högerkolumn')

  await page.getByLabel('Andra högerkolumnen').selectOption({ label: 'Efternamn' })
  await expect(vy(page)).not.toContainText('saknar sin andra högerkolumn')

  await tillResultat(page)
  await kor(page).click()
  await expect(page.locator('.rubrik[title="Rabatt"]')).toBeVisible()
  // Anna Karlsson finns två gånger i kundfilen och båda får rabatten; Erik
  // Öberg matchar trots skiftläget. Åsa saknar efternamn och får ingenting.
  await expect(page.getByRole('gridcell', { name: '10', exact: true })).toHaveCount(2)
  await expect(page.getByRole('gridcell', { name: '5', exact: true })).toHaveCount(1)
  await expect(page.getByRole('gridcell', { name: '7', exact: true })).toHaveCount(0)
})

test('rutnätets tangenter når inte fliken bakom en öppen vy', async ({ page }) => {
  await oppnaParet(page)

  // Markera en cell i rutnätet, och öppna sedan vyn ovanpå den. Exempelfilen
  // har Anna Karlsson två gånger med flit — det är dess dubblett.
  const anna = page.getByRole('gridcell', { name: 'Anna Karlsson', exact: true })
  await expect(anna).toHaveCount(2)
  await anna.first().click()
  await oppnaVyn(page)

  // Rutnätet finns inte på skärmen. Delete tömde annars en cell i en flik man
  // inte tittar på, och Ctrl+Z ångrade där.
  //
  // Kvittot är kvittensen: varje ändring i en flik ger en toast. Att i stället
  // läsa cellen efteråt skulle inte skilja lägena åt — ett Delete följt av ett
  // Ctrl+Z lämnar samma text som två tangenter som inte gjorde någonting.
  await page.locator('.slaihop__topp h2').click()
  await page.keyboard.press('Delete')
  await expect(page.locator('.toast', { hasText: 'Tömde' })).toHaveCount(0)
  await page.keyboard.press('Control+z')
  await expect(page.locator('.toast', { hasText: 'Ångrade' })).toHaveCount(0)
  // Ingen bokstav startade en redigering i den dolda fliken heller.
  await page.keyboard.press('x')

  await page.getByRole('button', { name: 'Avbryt' }).click()
  await expect(anna).toHaveCount(2)
  await expect(page.locator('.rutnat__cell input')).toHaveCount(0)
})

test('Enter aktiverar knapparna i vyn', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)

  // Rutnätets Enter startar cellredigering med preventDefault, vilket tog
  // knapparnas inbyggda aktivering ifrån dem — vyn gick inte att köra med
  // tangentbordet alls.
  const byt = page.getByRole('button', { name: 'Byt håll' })
  await byt.focus()
  await page.keyboard.press('Enter')
  await expect(stomme(page).locator('option:checked')).toHaveText(/exempel-order/)
})

test('resultatet säger per rad hur det gick', async ({ page }) => {
  await oppnaParet(page)
  await oppnaVyn(page)
  await valjNamnpar(page)
  await tillResultat(page)
  await kor(page).click()
  await expect(page.locator('.flik')).toHaveCount(3)

  // Utan kolumnen går de omatchade raderna inte att få tag på i resultatet:
  // filtren räknas per ordbokspost, så en utfylld cell går inte att söka på.
  await expect(page.locator('.rubrik[title="Träff"]')).toBeVisible()
  await expect(page.getByRole('gridcell', { name: 'ingen träff', exact: true }).first()).toBeVisible()

  // Och den går att filtrera på, vilket är hela poängen: en utfylld cell går
  // inte att söka på, så utan kolumnen fanns ingen väg till de omatchade.
  await page.getByRole('button', { name: /^Filter/ }).click()
  await page.getByRole('button', { name: '＋ Lägg till regel' }).click()
  const regel = page.locator('.regel').first()
  await regel.locator('select').first().selectOption({ label: 'Träff' })
  await regel.locator('select').nth(1).selectOption({ label: 'är' })
  await regel.locator('.regel__varde').first().fill('ingen träff')
  await expect(page.locator('.statusrad')).toContainText('8 av 16 rader')
})
