import { expect, test, type Page } from '@playwright/test'
import { klickaOppnaOmFragad } from './hjalp.js'
import { DBNAMN } from './lagringshjalp.js'

/*
 * Minnet: namnbyten. Regeln *Byt namn på kolumn* (Tim, 2026-12-27) ska byta
 * rubriken automatiskt när en fil med det gamla namnet öppnas, och ett
 * namnbyte man gör själv ska gå att lägga i Minnet från notisen.
 */

/** Minnet påslaget innan sidan laddas, med de regler som anges. */
async function medMinne(page: Page, minne: Record<string, unknown>) {
  await page.addInitScript(
    ([prefix, m]) => {
      localStorage.setItem(`${prefix}.minne.lage`, 'pa')
      localStorage.setItem(`${prefix}.minnen`, JSON.stringify([{ id: 'm1', namn: 'Standard', minne: m }]))
      localStorage.setItem(`${prefix}.minne.aktivt`, 'm1')
    },
    [DBNAMN, minne] as const,
  )
}

async function oppnaExempel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

test('ett namnbyte i Minnet byter rubriken när filen öppnas, och går att ångra', async ({ page }) => {
  await medMinne(page, { namnbyten: [{ id: 'b1', fran: ['Ort', 'City'], till: 'Stad', lage: 'auto' }] })
  await oppnaExempel(page)
  await expect(page.locator('.rubrik[title="Stad"]')).toBeVisible()
  await expect(page.locator('.rubrik[title="Ort"]')).toHaveCount(0)
  const notis = page.locator('.toast', { hasText: 'Minnet gjorde automatiskt' })
  await expect(notis).toContainText('Minnet gjorde automatiskt')
  await expect(notis).toContainText('Ort → Stad')
  await notis.getByRole('button', { name: 'Ångra' }).click()
  await expect(page.locator('.rubrik[title="Ort"]')).toBeVisible()
})

test('ett namnbyte som ska föreslås står som kort under Städa', async ({ page }) => {
  await medMinne(page, { namnbyten: [{ id: 'b1', fran: ['Ort'], till: 'Stad', lage: 'foresla' }] })
  await oppnaExempel(page)
  await expect(page.locator('.rubrik[title="Ort"]')).toBeVisible()
  await page.getByRole('button', { name: 'Städa' }).first().click()
  const kort = page.getByRole('checkbox', { name: /Ort ska heta Stad/ })
  await expect(kort).toBeVisible()
  await expect(kort).toHaveAttribute('aria-checked', 'true')
  await page.locator('.verktyg').getByRole('button', { name: 'Städa', exact: true }).click()
  await expect(page.locator('.rubrik[title="Stad"]')).toBeVisible()
})

test('Kom ihåg? i notisen efter ett namnbyte lägger regeln i Minnet', async ({ page }) => {
  await medMinne(page, {})
  await oppnaExempel(page)
  await page.getByRole('button', { name: 'Meny för kolumnen Ort' }).click()
  await page.getByRole('menuitem', { name: 'Byt namn…' }).click()
  await page.getByLabel('Nytt namn').fill('Stad')
  await page.getByRole('button', { name: 'Byt namn', exact: true }).click()
  await expect(page.locator('.rubrik[title="Stad"]')).toBeVisible()
  const notis = page.locator('.toast', { hasText: 'Kolumnen heter nu' })
  await expect(notis).toContainText('Kolumnen heter nu ”Stad”.')
  await notis.getByRole('button', { name: 'Kom ihåg?' }).click()
  const panel = page.locator('.verktyg')
  await expect(panel).toContainText('Kom ihåg namnbytet')
  await expect(panel).toContainText('Ort')
  await expect(panel).toContainText('Stad')
  await panel.getByRole('button', { name: 'Lägg i Minnet' }).click()
  await expect(page.locator('.toast', { hasText: 'byts automatiskt i nästa fil' })).toBeVisible()
  // Regeln syns i Minnet-panelen.
  await page.getByRole('button', { name: 'Minnet' }).first().click()
  await expect(page.locator('.verktyg')).toContainText('Ort → Stad')
})
