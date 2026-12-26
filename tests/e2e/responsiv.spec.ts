import { expect, test, type Locator, type Page } from '@playwright/test'

/*
 * Smala fönster.
 *
 * Under 1100 px får rutnätet hela bredden, och kolumnpanelen och
 * högerpanelen blir lådor som skjuts in över det. Verktygsraderna rullar i
 * sidled så fort de inte får plats. Brytpunkterna står i `skal/skarm.ts` och i
 * slutet av `base.css`; testerna här står precis på var sin sida om dem.
 */

async function oppnaExempel(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await page.getByRole('button', { name: 'Öppna filen' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

/** Väntar ut lådans inglidning, så att måtten nedan är slutläget och inte en bildruta på vägen. */
const stilla = (lada: Locator) =>
  lada.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)))

const kolumnpanel = (page: Page) => page.locator('.panel').filter({ hasText: 'Kolumner' })
const inspektor = (page: Page) => page.locator('.panel--hoger')

test.describe('brett fönster', () => {
  test.use({ viewport: { width: 1100, height: 700 } })

  test('panelerna står bredvid rutnätet och statusraden har inga lådknappar', async ({ page }) => {
    await oppnaExempel(page)
    await expect(kolumnpanel(page)).toBeVisible()
    await expect(inspektor(page)).toBeVisible()
    await expect(page.locator('.lada')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Inspektör' })).toHaveCount(0)
  })
})

test.describe('smalt fönster', () => {
  test.use({ viewport: { width: 1099, height: 700 } })

  test('rutnätet får hela bredden och panelerna öppnas som lådor', async ({ page }) => {
    await oppnaExempel(page)
    await expect(kolumnpanel(page)).toHaveCount(0)
    await expect(inspektor(page)).toHaveCount(0)

    // Rutnätet går från kant till kant.
    const rutnat = (await page.locator('.rutnat').boundingBox())!
    expect(rutnat.x).toBeLessThan(2)
    expect(rutnat.x + rutnat.width).toBeGreaterThan(1097)

    // Kolumnlistan: öppnas från statusraden, ligger över rutnätet, stängs med krysset.
    const kolumner = page.getByRole('button', { name: 'Kolumner', exact: true })
    await kolumner.click()
    await expect(kolumner).toHaveAttribute('aria-pressed', 'true')
    const lada = page.getByRole('complementary', { name: 'Kolumner' })
    await expect(lada).toBeVisible()
    await expect(lada.locator('.kolrad')).toHaveCount(8)
    await stilla(lada)
    const ladansRuta = (await lada.boundingBox())!
    expect(ladansRuta.x).toBe(0)
    expect(ladansRuta.width).toBeLessThan(400)
    // Rutnätet ligger kvar under, lika brett som förut.
    expect((await page.locator('.rutnat').boundingBox())!.width).toBe(rutnat.width)
    await lada.getByRole('button', { name: 'Stäng panelen' }).click()
    await expect(lada).toHaveCount(0)
    await expect(kolumner).toHaveAttribute('aria-pressed', 'false')

    // Inspektören: öppnas från statusraden, stängs med Escape.
    await page.getByRole('button', { name: 'Inspektör' }).click()
    const hoger = page.getByRole('complementary', { name: 'Kolumn' })
    await expect(hoger).toBeVisible()
    await expect(hoger.locator('.panel--hoger')).toContainText('Kundnr')
    await page.keyboard.press('Escape')
    await expect(hoger).toHaveCount(0)
  })

  test('lådorna öppnas en i taget', async ({ page }) => {
    // I ett riktigt smalt fönster täcker de varandra; den man just bad om ska synas.
    await page.setViewportSize({ width: 390, height: 760 })
    await oppnaExempel(page)
    await page.getByRole('button', { name: 'Inspektör' }).click()
    await expect(page.locator('.lada--hoger')).toBeVisible()
    await page.getByRole('button', { name: 'Kolumner', exact: true }).click()
    await expect(page.locator('.lada--hoger')).toHaveCount(0)
    await expect(page.locator('.lada--vanster')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Inspektör' })).toHaveAttribute('aria-pressed', 'false')
    // Och ingenting tvingar sidan att rulla i sidled.
    const [scroll, klient] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ])
    expect(scroll).toBe(klient)
  })

  test('sidan rullar inte i sidled när redigeringsfältet är bredare än fönstret', async ({ page }) => {
    // Utan pivotknappen är fältet ungefär 900 px brett, så 900 hade stått på
    // gränsen och vänt med typsnittet. 800 ger marginal och är samma layout.
    await page.setViewportSize({ width: 800, height: 640 })
    await oppnaExempel(page)
    const [scroll, klient] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ])
    expect(scroll).toBe(klient)
    const falt = page.locator('.redigeringsfalt--rad')
    expect(await falt.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true)
    await falt.evaluate((e) => e.scrollTo({ left: e.scrollWidth }))
    await expect(page.getByRole('button', { name: /Flera filer/ })).toBeInViewport()
  })

  test('ett klick utanför lådan stänger den', async ({ page }) => {
    await oppnaExempel(page)
    await page.getByRole('button', { name: 'Kolumner', exact: true }).click()
    await expect(page.locator('.lada--vanster')).toBeVisible()
    await page.getByRole('button', { name: 'Stäng panelen' }).last().click()
    await expect(page.locator('.lada')).toHaveCount(0)
  })

  test('ett verktyg öppnar sin egen låda och stänger den med foten', async ({ page }) => {
    await oppnaExempel(page)
    await page.getByRole('button', { name: 'Meny för kolumnen Registrerad' }).click()
    await page.getByRole('menuitem', { name: /^Datum/ }).first().click()

    const lada = page.locator('.lada--hoger')
    await expect(lada).toBeVisible()
    await expect(lada.locator('.verktyg')).toBeVisible()
    // Verktyget har sin egen fot; lådan lägger inte till ett andra kryss.
    await expect(lada.getByRole('button', { name: 'Stäng panelen' })).toHaveCount(0)
    await stilla(lada)
    const ruta = (await lada.boundingBox())!
    expect(ruta.x + ruta.width).toBe(1099)

    await lada.getByRole('button', { name: 'Avbryt' }).click()
    await expect(page.locator('.lada')).toHaveCount(0)
  })

  test('lådan följer det lodräta redigeringsfältet', async ({ page }) => {
    await oppnaExempel(page)
    await page.getByRole('button', { name: 'Inställningar' }).click()
    await page.getByRole('dialog', { name: 'Inställningar' }).getByRole('radio', { name: 'Lodrätt' }).click()
    await page.keyboard.press('Escape')
    await expect(page.locator('.redigeringsfalt--lodrat')).toBeVisible()

    await page.getByRole('button', { name: 'Kolumner', exact: true }).click()
    await stilla(page.locator('.lada--vanster'))
    const falt = (await page.locator('.redigeringsfalt--lodrat').boundingBox())!
    const lada = (await page.locator('.lada--vanster').boundingBox())!
    // Lådan börjar där fältet slutar, i stället för att täcka det.
    expect(Math.abs(lada.x - (falt.x + falt.width))).toBeLessThan(2)
  })

  test('en förminskning stänger det som stod öppet', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 })
    await oppnaExempel(page)
    await expect(kolumnpanel(page)).toBeVisible()

    await page.setViewportSize({ width: 900, height: 700 })
    await expect(kolumnpanel(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Inspektör' })).toBeVisible()
    await page.getByRole('button', { name: 'Inspektör' }).click()
    await expect(page.locator('.lada--hoger')).toBeVisible()

    // Brett igen: panelerna står bredvid rutnätet, utan låda.
    await page.setViewportSize({ width: 1280, height: 700 })
    await expect(page.locator('.lada')).toHaveCount(0)
    await expect(kolumnpanel(page)).toBeVisible()
    await expect(inspektor(page)).toBeVisible()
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
