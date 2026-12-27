import { expect, test, type Page } from '@playwright/test'
import { klickaOppnaOmFragad } from './hjalp.js'

async function oppnaExempel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

async function oppnaDubbletter(page: Page) {
  // Knappen i verktygsfältet, inte chippet "Bara dubbletterna" i raden ovanför tabellen.
  await page.getByRole('button', { name: /^Dubbletter/ }).click()
  await expect(page.locator('.verktyg')).toBeVisible()
}

/** Nyckelns kolumner är chips; själva kryssrutan är dold, så chippet klickas. */
const nyckelkryss = (page: Page, namn: string) =>
  page.locator('.verktyg .slaihop__chips .chip', { hasText: new RegExp(`^${namn}$`) })

/** Behåll-valet och normaliseringen ligger under ”Fler val”. */
async function oppnaFlerVal(page: Page) {
  const del = page.locator('.verktyg details.flerval')
  if (!(await del.evaluate((el) => (el as HTMLDetailsElement).open))) {
    await del.locator('summary').click()
  }
}

async function kryssaUr(page: Page, namn: string) {
  const chip = nyckelkryss(page, namn)
  if (await chip.locator('input').isChecked()) await chip.click()
}

test('hela raden hittar inget, men Namn och E-post gör det', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)

  // Anna Karlsson finns två gånger, men med olika kundnummer — så en
  // jämförelse av hela raden hittar ingenting.
  await expect(page.locator('.verktyg')).toContainText('Inga dubbletter med den här nyckeln')

  // Kryssa ur allt utom Namn och E-post.
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }
  await expect(page.locator('.verktyg__underrubrik')).toHaveText('1 grupp · 2 rader')

  // Att beskriva vad som räknas som lika får inte dölja rader av sig självt.
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(page.getByRole('button', { name: 'Visa alla rader' })).toHaveCount(0)
})

test('visar dubbletterna med grupperna samlade', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')
  await expect(page.getByRole('gridcell', { name: 'Anna Karlsson', exact: true })).toHaveCount(2)
  await expect(page.locator('.rutnat__rad--gruppslut')).toHaveCount(1)
})

test('tar bort dubbletterna och går att ångra', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  await oppnaFlerVal(page)

  await page.getByRole('radio', { name: 'Den första i filen' }).click()
  await page.getByRole('button', { name: /^Ta bort 1 rad/ }).click()

  await expect(page.locator('.statusrad')).toContainText('15 rader')
  // Panelen stängs, eftersom en dubblettvy utan dubbletter ser trasig ut.
  await expect(page.locator('.verktyg')).toHaveCount(0)
  await expect(page.getByRole('gridcell', { name: 'Anna Karlsson', exact: true })).toHaveCount(1)
  // Den som blev kvar är den första i filen: kundnummer 10021.
  await expect(page.getByRole('gridcell', { name: '10021', exact: true })).toBeVisible()
  await expect(page.getByRole('gridcell', { name: '10035', exact: true })).toHaveCount(0)

  await page.keyboard.press('Control+z')
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(page.getByRole('gridcell', { name: '10035', exact: true })).toBeVisible()
})

test('behåll den sista sparar den andra raden i stället', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  await oppnaFlerVal(page)

  await page.getByRole('radio', { name: 'Den sista i filen' }).click()
  await page.getByRole('button', { name: /^Ta bort 1 rad/ }).click()
  await expect(page.getByRole('gridcell', { name: '10035', exact: true })).toBeVisible()
  await expect(page.getByRole('gridcell', { name: '10021', exact: true })).toHaveCount(0)
})

test('normaliseringen avgör vad som räknas som lika', async ({ page }) => {
  await oppnaExempel(page)

  // Skriv om en Malmö till MALMÖ.
  await page.getByRole('gridcell', { name: 'Malmö', exact: true }).first().dblclick()
  const falt = page.locator('.rutnat__redigering')
  await falt.fill('MALMÖ')
  await falt.press('Enter')

  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Namn', 'E-post', 'Registrerad', 'Postnr', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  // Med skiftläge ignorerat hör MALMÖ ihop med Malmö.
  await expect(page.locator('.verktyg__underrubrik')).toHaveText('1 grupp · 2 rader')
  await oppnaFlerVal(page)
  await page.getByRole('checkbox', { name: 'VERSALER' }).uncheck()
  await expect(page.locator('.verktyg')).toContainText('Inga dubbletter med den här nyckeln')
})

test('helt identiska grupper skiljs från dem som bara är lika i nyckeln', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  // Anna-raderna är lika i Namn och E-post men har olika kundnummer, alltså
  // inte identiska i varje kolumn.
  await expect(page.locator('.dubb__not')).toContainText('1 av grupperna skiljer sig utanför nyckeln')
})

test('välj själv vilken rad som stannar', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  // Valet slår på dubblettvyn av sig självt — utan grupper syns finns inget
  // att peka på.
  await oppnaFlerVal(page)
  await page.getByRole('radio', { name: 'Den jag väljer' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')

  const ringar = page.locator('.radnr__behall')
  await expect(ringar).toHaveCount(2)
  await expect(ringar.first()).toHaveAttribute('aria-pressed', 'true')

  await ringar.nth(1).click()
  await expect(ringar.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(ringar.first()).toHaveAttribute('aria-pressed', 'false')

  await page.getByRole('button', { name: /^Ta bort 1 rad/ }).click()
  await expect(page.locator('.statusrad')).toContainText('15 rader')
  // Den valda raden är den andra, alltså kundnummer 10035.
  await expect(page.getByRole('gridcell', { name: '10035', exact: true })).toBeVisible()
  await expect(page.getByRole('gridcell', { name: '10021', exact: true })).toHaveCount(0)
})

test('ett gammalt handval styr inte när läget bytts till första i filen', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }

  // Peka ut den andra raden för hand...
  await oppnaFlerVal(page)
  await page.getByRole('radio', { name: 'Den jag väljer' }).click()
  await page.locator('.radnr__behall').nth(1).click()
  await expect(page.locator('.radnr__behall').nth(1)).toHaveAttribute('aria-pressed', 'true')

  // ...men ångra sig och byt till "Den första i filen". Inga ringar ritas då,
  // så ett handval som ändå vann hade varit osynligt — förut gjorde det det.
  await oppnaFlerVal(page)
  await page.getByRole('radio', { name: 'Den första i filen' }).click()
  await page.getByRole('button', { name: /^Ta bort 1 rad/ }).click()

  await expect(page.getByRole('gridcell', { name: '10021', exact: true })).toBeVisible()
  await expect(page.getByRole('gridcell', { name: '10035', exact: true })).toHaveCount(0)
})

test('dubblettvyn går att slå av från panelens fot och från raden ovanför tabellen', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }
  // Innan vyn är på finns varken raden eller knappen, och foten säger Stäng.
  await expect(page.locator('.filterrad--dubbletter')).toHaveCount(0)
  await expect(page.locator('.verktyg').getByRole('button', { name: 'Avbryt' })).toHaveCount(0)
  await expect(page.locator('.verktyg .yta__fot').getByRole('button', { name: 'Stäng' })).toBeVisible()

  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')
  const rad = page.locator('.filterrad--dubbletter')
  await expect(rad).toContainText('Bara dubbletterna · 1 grupp')
  await expect(rad).toContainText('2 av 16 rader')

  // Foten slår av vyn; panelen står kvar med nyckeln.
  await page.locator('.verktyg').getByRole('button', { name: 'Slå av dubblettvyn' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(rad).toHaveCount(0)
  await expect(page.locator('.verktyg__underrubrik')).toHaveText('1 grupp · 2 rader')

  // Raden ovanför tabellen slår också av.
  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')
  await rad.getByRole('button', { name: 'Slå av dubblettvyn' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(rad).toHaveCount(0)
})

test('dubblettvyn släcks när panelen stängs, men nyckeln ligger kvar', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
    await kryssaUr(page, namn)
  }
  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')

  // Stäng i foten: filen som vanligt.
  await page.locator('.verktyg .yta__fot').getByRole('button', { name: 'Stäng' }).click()
  await expect(page.locator('.verktyg')).toHaveCount(0)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(page.locator('.filterrad--dubbletter')).toHaveCount(0)

  // Panelen minns nyckeln; vyn slås på igen och Dubbletter-knappen stänger.
  await oppnaDubbletter(page)
  await expect(page.locator('.verktyg__underrubrik')).toHaveText('1 grupp · 2 rader')
  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')
  await page.getByRole('button', { name: /^Dubbletter/ }).click()
  await expect(page.locator('.verktyg')).toHaveCount(0)
  await expect(page.locator('.filterrad--dubbletter')).toHaveCount(0)
  await expect(page.locator('.statusrad')).not.toContainText('av 16 rader')

  // Ett annat verktyg i panelen likaså.
  await oppnaDubbletter(page)
  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('2 av 16 rader')
  await page.getByRole('button', { name: /^Filter/ }).click()
  await expect(page.locator('.verktyg')).toContainText('Filter')
  await expect(page.locator('.filterrad--dubbletter')).toHaveCount(0)
  await expect(page.locator('.statusrad')).not.toContainText('av 16 rader')
})

test('dubblettvy utan dubbletter säger varför tabellen är tom, med knappen tillbaka', async ({ page }) => {
  await oppnaExempel(page)
  await oppnaDubbletter(page)
  // Hela raden som nyckel hittar inget; vyn på gör tabellen tom.
  await page.getByRole('radio', { name: 'Bara dubbletterna' }).click()
  await expect(page.locator('.statusrad')).toContainText('0 av 16 rader')
  const tomt = page.locator('.rutnat__tomt')
  await expect(tomt).toContainText('Inga dubbletter med den här nyckeln')
  await tomt.getByRole('button', { name: 'Slå av dubblettvyn' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(tomt).toHaveCount(0)
})
