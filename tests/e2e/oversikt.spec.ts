import { expect, test, type Page } from '@playwright/test'
import { klickaOppnaOmFragad } from './hjalp.js'

async function oppnaExempel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

test('översikten visar en rad per kolumn med ifyllnad och unika', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Översikt' }).click()

  const rader = page.locator('.oversikt__tabell tbody tr')
  await expect(rader).toHaveCount(8)
  await expect(rader.first()).toContainText('Kundnr')

  // Belopp saknas på en rad av sexton.
  const belopp = rader.filter({ hasText: 'Belopp' })
  await expect(belopp).toContainText('94 %')
})

test('översikten pekar ut datumkolumnen med sina format', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Översikt' }).click()

  const rad = page.locator('.oversikt__tabell tbody tr').filter({ hasText: 'Registrerad' })
  await expect(rad.locator('.oversikt__verktyg').first()).toContainText('Datum')
  await expect(rad.locator('.oversikt__skal').first()).toContainText('format')
})

test('klick på ett förslag öppnar rätt verktyg på rätt kolumn', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Översikt' }).click()

  const rad = page
    .locator('.oversikt__tabell tbody tr')
    .filter({ has: page.getByRole('button', { name: 'E-post', exact: true }) })
  await rad.locator('.oversikt__verktyg').first().click()

  await expect(page.locator('.oversikt')).toHaveCount(0)
  await expect(page.locator('.verktyg')).toContainText('E-post')
})

test('klick på kolumnnamnet går till kolumnen', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Översikt' }).click()
  await page.getByRole('button', { name: 'Ort', exact: true }).click()

  await expect(page.locator('.oversikt')).toHaveCount(0)
  await expect(page.locator('.rubrik--aktiv')).toContainText('Ort')
})

test('typen går att byta direkt i översikten', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Översikt' }).click()

  const rad = page.locator('.oversikt__tabell tbody tr').filter({ hasText: 'Registrerad' })
  await rad.getByLabel('Typ för Registrerad').selectOption({ label: 'Datum' })
  // Fyra av sexton värden går inte att läsa som datum i exempelfilen.
  await expect(rad.locator('.oversikt__problem')).toBeVisible()
})

test('paletten hittar översikten', async ({ page }) => {
  await oppnaExempel(page)
  await page.keyboard.press('Control+k')
  await page.getByLabel('Sök bland kommandon').fill('kolumnöversikt')
  await page.keyboard.press('Enter')
  await expect(page.locator('.oversikt')).toBeVisible()
})

test('knappen Dolda kolumner syns bara när något är dolt, och visar kolumnen igen', async ({ page }) => {
  await oppnaExempel(page)
  const dolda = page.getByRole('button', { name: /^Dolda kolumner/ })
  await expect(dolda).toHaveCount(0)

  await page.getByRole('button', { name: 'Meny för kolumnen E-post' }).click()
  await page.getByRole('menuitem', { name: 'Dölj kolumnen' }).click()
  await page.getByRole('button', { name: 'Meny för kolumnen Ort' }).click()
  await page.getByRole('menuitem', { name: 'Dölj kolumnen' }).click()
  await expect(page.getByRole('columnheader', { name: /E-post/ })).toHaveCount(0)

  // Knappen dyker upp med antalet, och menyn har en rad per kolumn.
  await expect(dolda).toHaveAccessibleName('Dolda kolumner (2) ▾')
  await dolda.click()
  await page.getByRole('menuitem', { name: 'Visa E-post' }).click()
  await expect(page.getByRole('columnheader', { name: /E-post/ })).toBeVisible()
  await expect(dolda).toHaveAccessibleName('Dolda kolumner (1) ▾')

  // En kvar: ingen *Visa alla*, bara raden för kolumnen. Sedan är knappen borta.
  await dolda.click()
  await expect(page.getByRole('menuitem', { name: /Visa alla/ })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Visa Ort' }).click()
  await expect(page.getByRole('columnheader', { name: /Ort/ })).toBeVisible()
  await expect(dolda).toHaveCount(0)
})

test('Visa alla i menyn tar tillbaka alla dolda kolumner på en gång', async ({ page }) => {
  await oppnaExempel(page)
  for (const namn of ['E-post', 'Ort']) {
    await page.getByRole('button', { name: `Meny för kolumnen ${namn}` }).click()
    await page.getByRole('menuitem', { name: 'Dölj kolumnen' }).click()
  }
  await page.getByRole('button', { name: /^Dolda kolumner/ }).click()
  await page.getByRole('menuitem', { name: 'Visa alla 2 dolda kolumner' }).click()
  await expect(page.getByRole('columnheader', { name: /E-post/ })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: /Ort/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Dolda kolumner/ })).toHaveCount(0)
})

test('klick på en dold kolumn i översikten visar den igen', async ({ page }) => {
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Meny för kolumnen E-post' }).click()
  await page.getByRole('menuitem', { name: 'Dölj kolumnen' }).click()

  await page.getByRole('button', { name: 'Översikt' }).click()
  // Många rader nämner E-post bland förslagen; radrubriken pekar ut rätt rad.
  const rad = page
    .locator('.oversikt__tabell tbody tr')
    .filter({ has: page.locator('.oversikt__namn', { hasText: /^E-post/ }) })
  await expect(rad).toContainText('dold')
  await rad.locator('.oversikt__namn').click()

  // Översikten står kvar, märket är borta, och kolumnen syns när man stänger.
  await expect(rad).not.toContainText('dold')
  await page.getByRole('button', { name: 'Stäng översikten' }).click()
  await expect(page.getByRole('columnheader', { name: /E-post/ })).toBeVisible()
})
