import { expect, test } from '@playwright/test'
import { PIVOT_AKTIV } from '../../src/funktioner.js'

/*
 * Pivoten är pausad (`src/funktioner.ts`): koden finns kvar men ingen väg in
 * ska synas. Testet vaktar de två dörrarna — knappen i redigeringsfältet och
 * posten i paletten — så att ingen råkar öppna dem igen utan att slå på flaggan.
 */
test.skip(PIVOT_AKTIV, 'Gäller bara medan pivoten är pausad')

test('pivoten syns varken i redigeringsfältet eller i paletten', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await page.getByRole('button', { name: 'Öppna filen' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')

  await expect(page.getByRole('button', { name: 'Pivot', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Sammanfatta…' })).toBeVisible()

  await page.keyboard.press('Control+k')
  await page.getByPlaceholder('Vad vill du göra?').fill('pivot')
  await expect(page.locator('.palett__post', { hasText: 'Pivot' })).toHaveCount(0)
})
