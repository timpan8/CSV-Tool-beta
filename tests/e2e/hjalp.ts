import { expect, type Page } from '@playwright/test'

/*
 * Gemensamma vägar genom det nya skalet (2026-12-27).
 *
 * Filer öppnas utan dialog när tolkningen är säker, flerfilsjobben väljs
 * genom att kryssa i flikar och klicka ett jobbkort, och kolumnverktygen
 * ligger som kort i en panel i stället för i en undermeny. Testerna ska
 * handla om verktygen, inte om var i skalet de råkar sitta — därför samlas
 * vägarna här.
 */

/**
 * Klickar *Öppna filen* om importdialogen visas, annars inte, och väntar
 * tills en flik till har öppnats. Anropas direkt efter att filen valts, så
 * att flikräkningen är den före öppningen.
 */
export async function klickaOppnaOmFragad(page: Page) {
  const flikar = page.locator('.flik')
  const fore = await flikar.count()
  const knapp = page.getByRole('button', { name: 'Öppna filen' })
  for (let i = 0; i < 100; i++) {
    if ((await flikar.count()) > fore) return
    if (await knapp.isVisible()) {
      await knapp.click()
      await expect(flikar).toHaveCount(fore + 1)
      return
    }
    await page.waitForTimeout(100)
  }
  await expect(flikar).toHaveCount(fore + 1)
}

/** Väntar tills `antal` flikar finns, och klickar bort importdialoger på vägen. */
export async function oppnaBadaOmFragade(page: Page, antal = 2) {
  const knapp = page.getByRole('button', { name: 'Öppna filen' })
  for (let i = 0; i < 40; i++) {
    if ((await page.locator('.flik').count()) >= antal) break
    if (await knapp.isVisible()) await knapp.click()
    await page.waitForTimeout(100)
  }
  await expect(page.locator('.flik')).toHaveCount(antal)
}

/** Exempelfilen med 16 kunder, öppnad från startsidan. */
export async function oppnaExempelfil(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna exempelfil' }).click()
  await klickaOppnaOmFragad(page)
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

/** Exempelparet kunder + ordrar som två flikar, med kundfilen aktiv. */
export async function oppnaExempelparet(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Öppna två filer att slå ihop' }).click()
  await oppnaBadaOmFragade(page)
  await page.locator('.flik__namn', { hasText: 'exempel-kunder.csv' }).click()
  await expect(page.locator('.statusrad')).toContainText('16 rader')
}

export type Jobb = 'Hämta kolumner' | 'Jämför' | 'Lägg ihop rader' | 'Uppdatera ur fil'

/** Kryssar i alla öppna flikar och klickar ett jobbkort. */
export async function oppnaJobb(page: Page, jobb: Jobb) {
  const kryss = page.locator('.flik__kryss')
  const n = await kryss.count()
  for (let i = 0; i < n; i++) {
    const k = kryss.nth(i)
    if (!(await k.isChecked())) await k.click()
  }
  await page.locator('.jobbkort', { hasText: jobb }).first().click()
}

/**
 * Öppnar ett kolumnverktyg: kolumnmenyn → *Verktyg för kolumnen…* → kortet.
 * `post` är verktygets namn som det stod i den gamla menyn, med eller utan
 * avslutande ”…”.
 */
export async function oppnaKolumnverktyg(page: Page, kolumn: string, post: string | RegExp) {
  await page.getByRole('button', { name: `Meny för kolumnen ${kolumn}` }).click()
  // Det som fortfarande är en menypost (Byt namn…, mallens val) klickas direkt.
  const direkt = page.locator('.meny').first().getByRole('menuitem', { name: post })
  if ((await direkt.count()) > 0) {
    await direkt.first().click()
    return
  }
  await page.getByRole('menuitem', { name: /^Verktyg för/ }).click()
  await klickaVerktygskort(page, post)
}

/** Hovrar *Mer* i den öppna kolumnmenyn och ger undermenyns post. */
export async function merPost(page: Page, post: string | RegExp) {
  await page.locator('.meny').first().getByRole('menuitem', { name: 'Mer', exact: true }).hover()
  return page.locator('.meny--under').first().getByRole('menuitem', { name: post })
}

/** Klickar verktygets kort i kolumnpanelen som redan är öppen. */
export async function klickaVerktygskort(page: Page, post: string | RegExp) {
  const text = typeof post === 'string' ? post : post.source
  const namn = text.replace(/^\^/, '').replace(/[…\\]/g, '').replace(/\$$/, '').trim()
  const kort = page.locator('.kolverktyg__kort').filter({ has: page.locator('b', { hasText: new RegExp(`^${namn.replace(/[.*+?()[\]{}|]/g, '\\$&')}`) }) })
  await kort.first().click()
  await expect(page.locator('.verktyg')).toBeVisible()
}
