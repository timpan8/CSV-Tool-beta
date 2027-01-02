import { expect, test, type Page } from '@playwright/test'
import { oppnaExempelparet, oppnaJobb } from './hjalp.js'

/**
 * Uppdatera ur fil: de nya värdena skrivs in i raderna som finns, matchat
 * på en nyckel, och inget annat rörs. Exempelparet har ingen gemensam
 * kolumn som är gjord för det här, men `Namn ← Name` duger som prov:
 * orderfilen stavar några namn annorlunda, och det är precis en sådan
 * skillnad verktyget ska visa innan den skrivs.
 */
const vy = (page: Page) => page.locator('.uppdatera')
const cell = (page: Page, text: string) => page.getByRole('gridcell', { name: text, exact: true })

async function oppnaVyn(page: Page) {
  await oppnaExempelparet(page)
  await oppnaJobb(page, 'Uppdatera ur fil')
  await expect(vy(page)).toBeVisible()
}

test('jobbkortet öppnar vyn med nyckeln och kolumnerna föreslagna', async ({ page }) => {
  await oppnaVyn(page)
  // Nyckeln är sammanslagningens förslag: E-post = mail.
  await expect(page.getByLabel('Nyckel i listan, par 1')).toHaveValue(/./)
  const nyckelV = page.getByLabel('Nyckel i listan, par 1').locator('option:checked')
  await expect(nyckelV).toHaveText('E-post')
  await expect(page.getByLabel('Nyckel i uppdateringen, par 1').locator('option:checked')).toHaveText('mail')
  // Namn ← Name är synonymer och föreslås; nyckelkolumnerna föreslås inte.
  await expect(page.getByLabel('Kolumn som skrivs, par 1').locator('option:checked')).toHaveText('Namn')
  await expect(page.getByLabel('Kolumn som värdet hämtas ur, par 1').locator('option:checked')).toHaveText('Name')
  await expect(page.locator('.uppdatera__tal')).toContainText('av 16 rader i listan hittar sin rad')
  // Listan visar före och efter för varje ändring.
  await expect(page.locator('.uppdatera__tabell tbody tr').first()).toContainText('Anna Karlsson')
  await expect(page.locator('.uppdatera__tabell tbody tr').first()).toContainText('anna karlsson')
})

test('uppdaterar i filen som ett steg, färgar cellerna, och Ctrl+Z backar allt', async ({ page }) => {
  await oppnaVyn(page)
  const knapp = page.locator('.jamfor__fot .knapp--primar')
  await expect(knapp).toHaveText(/^Uppdatera \d+ celler$/)
  // Skriv i filen, inte i en kopia.
  await page.locator('.resultatval__alternativ').nth(1).click()
  await knapp.click()

  await expect(vy(page)).toHaveCount(0)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  // Första Anna Karlsson (matchad på e-post) har fått orderfilens stavning.
  await expect(cell(page, 'anna karlsson').first()).toBeVisible()
  // Rader utan motsvarighet i uppdateringen rörs inte.
  await expect(cell(page, 'Omar Haddad')).toBeVisible()
  await expect(page.locator('.toast').last()).toContainText('Uppdaterade')

  await page.keyboard.press('Control+z')
  await expect(cell(page, 'anna karlsson')).toHaveCount(0)
  await expect(cell(page, 'Anna Karlsson').first()).toBeVisible()
})

test('Ny fil lämnar originalet orört och lägger resultatet i en kopia', async ({ page }) => {
  await oppnaVyn(page)
  await page.locator('.jamfor__fot .knapp--primar').click()
  await expect(page.locator('.flik')).toHaveCount(3)
  await expect(page.locator('.flik--aktiv, .flik[aria-selected="true"]').first()).toContainText('uppdaterad')
  await expect(cell(page, 'anna karlsson').first()).toBeVisible()
  // Originalet står kvar som det var.
  await page.locator('.flik__namn', { hasText: /^exempel-kunder\.csv$/ }).click()
  await expect(cell(page, 'anna karlsson')).toHaveCount(0)
})

test('rader som bara finns i uppdateringen kan läggas till sist', async ({ page }) => {
  await oppnaVyn(page)
  await page.locator('.resultatval__alternativ').nth(1).click()
  await page.getByRole('radio', { name: 'Lägg till sist i listan' }).click()
  const knapp = page.locator('.jamfor__fot .knapp--primar')
  await expect(knapp).toHaveText(/och lägg till \d+ rader/)
  await knapp.click()
  await expect(page.locator('.statusrad')).not.toContainText('16 rader')
  // Petra Sund finns bara i orderfilen och står nu sist, med nyckeln ifylld.
  await expect(cell(page, 'Petra Sund')).toBeVisible()
  await expect(cell(page, 'petra.sund@okand.se')).toBeVisible()
  await page.keyboard.press('Control+z')
  await expect(page.locator('.statusrad')).toContainText('16 rader')
  await expect(cell(page, 'Petra Sund')).toHaveCount(0)
})

test('paletten öppnar vyn', async ({ page }) => {
  await oppnaExempelparet(page)
  await page.keyboard.press('Control+k')
  await page.getByPlaceholder('Vad vill du göra?').fill('Uppdatera ur')
  await page.keyboard.press('Enter')
  await expect(vy(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(vy(page)).toHaveCount(0)
})
