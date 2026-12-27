import { expect, test, type Locator, type Page } from '@playwright/test'
import { klickaOppnaOmFragad } from './hjalp.js'

/*
 * Smala fönster.
 *
 * Rutnätet har hela bredden i alla fönster: det nya skalet har ingen
 * kolumnlista till vänster. Under 1100 px blir verktygspanelen till höger en
 * låda som skjuts in över rutnätet. Verktygsraderna rullar i sidled så fort
 * de inte får plats. Brytpunkten står i `skal/skarm.ts` och i slutet av
 * `base.css`; testerna här står precis på var sin sida om den.
 */

async function oppnaExempel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

/** Väntar ut lådans inglidning, så att måtten nedan är slutläget och inte en bildruta på vägen. */
const stilla = (lada: Locator) =>
  lada.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)))

const oppnaDatumverktyget = async (page: Page) => {
  await page.getByRole('button', { name: 'Meny för kolumnen Registrerad' }).click()
  await page.getByRole('menuitem', { name: /^Verktyg för/ }).click()
  await page.locator('.kolverktyg__kort', { hasText: 'Datum' }).first().click()
  await expect(page.locator('.verktyg')).toBeVisible()
}

test.describe('brett fönster', () => {
  test.use({ viewport: { width: 1100, height: 700 } })

  test('verktygspanelen står bredvid rutnätet, utan låda', async ({ page }) => {
    await oppnaExempel(page)
    await oppnaDatumverktyget(page)
    await expect(page.locator('.lada')).toHaveCount(0)
    // Rutnätet och panelen delar på bredden.
    const rutnat = (await page.locator('.rutnat').boundingBox())!
    expect(rutnat.x + rutnat.width).toBeLessThan(1000)
  })
})

test.describe('smalt fönster', () => {
  test.use({ viewport: { width: 1099, height: 700 } })

  test('rutnätet får hela bredden och verktyget öppnas som en låda', async ({ page }) => {
    await oppnaExempel(page)

    // Rutnätet går från kant till kant.
    const rutnat = (await page.locator('.rutnat').boundingBox())!
    expect(rutnat.x).toBeLessThan(2)
    expect(rutnat.x + rutnat.width).toBeGreaterThan(1097)

    await oppnaDatumverktyget(page)
    const lada = page.locator('.lada--hoger')
    await expect(lada).toBeVisible()
    await expect(lada.locator('.verktyg')).toBeVisible()
    // Verktyget har sin egen fot; lådan lägger inte till ett andra kryss.
    await expect(lada.getByRole('button', { name: 'Stäng panelen' })).toHaveCount(0)
    await stilla(lada)
    const ruta = (await lada.boundingBox())!
    expect(ruta.x + ruta.width).toBe(1099)
    // Rutnätet ligger kvar under, lika brett som förut.
    expect((await page.locator('.rutnat').boundingBox())!.width).toBe(rutnat.width)

    await lada.getByRole('button', { name: 'Avbryt' }).click()
    await expect(page.locator('.lada')).toHaveCount(0)
  })

  test('Escape stänger lådan', async ({ page }) => {
    await oppnaExempel(page)
    await oppnaDatumverktyget(page)
    await expect(page.locator('.lada--hoger')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.lada')).toHaveCount(0)
  })

  test('sidan rullar inte i sidled när redigeringsfältet är bredare än fönstret', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 640 })
    await oppnaExempel(page)
    const [scroll, klient] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ])
    expect(scroll).toBe(klient)
    const falt = page.locator('.redigeringsfalt--rad')
    expect(await falt.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true)
    await falt.evaluate((e) => e.scrollTo({ left: e.scrollWidth }))
    await expect(page.getByRole('button', { name: 'Översikt' })).toBeInViewport()
  })

  test('en förminskning gör panelen till en låda, och en förstoring tar tillbaka den', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 })
    await oppnaExempel(page)
    await oppnaDatumverktyget(page)
    await expect(page.locator('.lada')).toHaveCount(0)

    await page.setViewportSize({ width: 900, height: 700 })
    await expect(page.locator('.lada--hoger')).toBeVisible()

    await page.setViewportSize({ width: 1280, height: 700 })
    await expect(page.locator('.lada')).toHaveCount(0)
    await expect(page.locator('.verktyg')).toBeVisible()
  })
})

test.describe('trångt fönster', () => {
  test.use({ viewport: { width: 640, height: 700 } })

  test('verktygsraderna rullar i sidled i stället för att klippas', async ({ page }) => {
    await oppnaExempel(page)
    for (const rad of ['.verktygsrad', '.redigeringsfalt--rad']) {
      const el = page.locator(rad)
      const [scroll, klient] = await el.evaluate((e) => [e.scrollWidth, e.clientWidth])
      expect(scroll, `${rad} ska kunna rullas`).toBeGreaterThan(klient)
      // Det som står längst till höger går att nå.
      expect(await el.evaluate((e) => getComputedStyle(e).overflowX)).toBe('auto')
    }
    await page.locator('.verktygsrad').evaluate((e) => e.scrollTo({ left: e.scrollWidth }))
    await expect(page.getByRole('button', { name: 'Inställningar' })).toBeInViewport()
  })
})
