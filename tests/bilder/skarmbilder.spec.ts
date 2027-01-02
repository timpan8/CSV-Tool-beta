import { expect, test, type Locator, type Page } from '@playwright/test'
import { EN } from '../../src/ui/sprak/en.js'

/**
 * Skärmbilderna till användarguiden.
 *
 * Det här är inte ett test — det är ett verktyg som råkar vara skrivet som
 * ett. Playwright ger webbläsare, webbserver och väntan gratis, och en bild
 * som inte gick att ta faller med samma tydliga felmeddelande som ett trasigt
 * test. Sviten körs med `npm run bilder` och ligger utanför den vanliga
 * konfigurationens `testDir`, så den kostar ingenting i CI.
 *
 * **Sviten klickar på svenska och slår upp engelskan i appens egen ordbok.**
 * `EN` har den svenska texten som nyckel, precis som `t()` i `sprak.ts`. En
 * etikettlista av egen tillverkning hade tyst glidit isär från gränssnittet;
 * med ordboken faller i stället bildtagningen den dag en text skrivs om, och
 * pekar ut vilken bild det gäller.
 *
 * **Varje panel ställs in innan den fotograferas.** En tom panel visar inte
 * vad verktyget gör — den visar bara att det finns.
 */

const SPRAK = ['sv', 'en'] as const
type Sprak = (typeof SPRAK)[number]

/** Ett litet underlag med telefonnummer; exempelfilen har ingen sådan kolumn. */
const TELEFONFIL = [
  'Namn;Telefon',
  'Anna Karlsson;070-123 45 67',
  'Erik Öberg;+46 (0)8 - 123 456',
  'Åsa Öhman;0046 73 987 65 43',
  'Björn Åkesson;08/123 456',
  'Carl-Johan Nilsson;saknas',
  '',
].join('\r\n')

for (const sprak of SPRAK) {
  /** Etiketten på gränssnittets språk. */
  const L = (svenska: string): string => (sprak === 'en' ? (EN[svenska] ?? svenska) : svenska)

  /** Samma sak för en text med `{0}`-platshållare, som `tf()`. */
  const Lf = (svenska: string, ...delar: string[]): string =>
    L(svenska).replace(/\{(\d)\}/g, (_, i: string) => delar[Number(i)] ?? '')

  /** Ett reguljärt uttryck som matchar etiketten från början, utan `…`. */
  const borjar = (svenska: string): RegExp =>
    new RegExp(`^${L(svenska).replace(/…$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)

  test.describe(`bilder ${sprak}`, () => {
    // Fönstret är högt nog att rymma den längsta verktygspanelen — datum, med
    // sin formatinventering — utan att panelen behöver rullas. En bild av en
    // panel vars nedre tredjedel är avklippt svarar inte på frågan man ställde.
    //
    // `deviceScaleFactor: 1` ger bilder i samma storlek som skärmen visar dem
    // vid 100 %. Dubbel upplösning gjorde katalogen tre gånger så tung — och
    // en panelbild som är 1 800 punkter hög tar över sidan i stället för att
    // illustrera ett avsnitt som ska gå att skumma.
    test.use({ viewport: { width: 1400, height: 1080 }, deviceScaleFactor: 1 })

    test.beforeEach(async ({ context }) => {
      // Nyckeln följer kanalen, som i `src/version.ts`: betan sparar under
      // ett eget prefix, och bilderna tas av det bygge som ska publiceras.
      const nyckel = `${process.env.VITE_KANAL === 'beta' ? 'csv-verkstan-beta' : 'csv-verkstan'}.sprak`
      await context.addInitScript(
        ({ nyckel, valt }: { nyckel: string; valt: Sprak }) => {
          try {
            localStorage.setItem(nyckel, valt)
          } catch {
            // Blockerad lagring — appen faller tillbaka på svenska, och
            // bildtagningen upptäcker det på nästa svenska etikett den letar
            // efter i ett gränssnitt som skulle varit engelskt.
          }
        },
        { nyckel, valt: sprak },
      )
    })

    /* ---------- Bildtagning ---------- */

    /** Tar bilden av hela sidan eller av ett element. */
    async function bild(page: Page, mal: Page | Locator, namn: string) {
      // Notiserna försvinner av sig själva efter några sekunder. Att vänta ut
      // dem är billigare än att förklara i guiden varför en ruta ligger över
      // tabellen i var tredje bild.
      await expect(page.locator('.toast')).toHaveCount(0, { timeout: 15_000 })
      await mal.screenshot({
        path: `docs/bilder/${sprak}/${namn}.png`,
        animations: 'disabled',
        caret: 'hide',
      })
    }

    /* ---------- Hjälpare ---------- */

    /**
     * Väntar in en fil som just öppnats, och klickar *Öppna filen* om
     * importdialogen visas. Den visas bara när filen har något att anmärka
     * på — exempelfilen har en tom rad, så där kommer den; ett rent underlag
     * öppnas direkt.
     */
    async function vantaInFil(page: Page, antalFlikar: number) {
      const knapp = page.getByRole('button', { name: L('Öppna filen') })
      for (let i = 0; i < 60; i++) {
        if ((await page.locator('.flik').count()) >= antalFlikar) break
        if (await knapp.isVisible()) await knapp.click()
        await page.waitForTimeout(100)
      }
      await expect(page.locator('.flik')).toHaveCount(antalFlikar)
    }

    /** Öppnar den inbyggda exempelfilen: 16 rader stökig svensk data. */
    async function oppnaExempel(page: Page) {
      await page.goto('/')
      await page.getByRole('button', { name: L('Öppna exempelfil') }).click()
      await vantaInFil(page, 1)
      await expect(page.locator('.statusrad')).toContainText('16')
    }

    /** Öppnar de två exempelfilerna som var sin flik, med kundfilen aktiv. */
    async function oppnaParet(page: Page) {
      await page.goto('/')
      await page.getByRole('button', { name: L('Öppna två filer att slå ihop') }).click()
      await vantaInFil(page, 2)
      await page.locator('.flik__namn', { hasText: 'exempel-kunder.csv' }).click()
      await expect(page.locator('.statusrad')).toContainText('16')
    }

    /** Kryssar i båda flikarna, så att jobbkorten visas. */
    async function kryssaParet(page: Page) {
      for (const kryss of await page.locator('.flik__kryss').all()) await kryss.check()
      await expect(page.locator('.jobbkort').first()).toBeVisible()
    }

    /** Öppnar ett av jobben via dess kort. */
    async function oppnaJobb(page: Page, jobb: 'Hämta kolumner' | 'Jämför' | 'Lägg ihop rader' | 'Uppdatera ur fil') {
      await kryssaParet(page)
      await page.locator('.jobbkort').filter({ hasText: borjar(jobb) }).first().click()
    }

    /** Ställer kolumnparet i Hämta kolumner på Namn ↔ Name. */
    async function namnparet(page: Page) {
      const par = page.locator('.slaihop__par').first()
      await par.locator('select').nth(0).selectOption({ label: 'Namn' })
      await par.locator('select').nth(1).selectOption({ label: 'Name' })
    }

    /** Öppnar kolumnmenyn (⋮ i rubriken). */
    async function kolumnmeny(page: Page, kolumn: string) {
      await page.getByRole('button', { name: Lf('Meny för kolumnen {0}', kolumn) }).click()
      await expect(meny(page)).toBeVisible()
    }

    /**
     * Öppnar ett verktyg för en kolumn: kolumnmenyn → *Verktyg för …* →
     * kortet med verktygets namn. Panelen visar det som passar kolumnen
     * först, så kortet står där det står; namnet är det som räknas.
     */
    async function oppnaVerktyg(page: Page, kolumn: string, verktyg: string) {
      await kolumnmeny(page, kolumn)
      await page.getByRole('menuitem', { name: L('Verktyg för kolumnen…') }).click()
      await page.locator('.kolverktyg__kort', { has: page.locator('b', { hasText: borjar(verktyg) }) }).first().click()
      await expect(panel(page)).toBeVisible()
    }

    /** Fältet med en viss etikett inne i verktygspanelen. */
    const falt = (page: Page, etikett: string) =>
      page.locator('.verktyg .falt', { hasText: L(etikett) }).first()

    const panel = (page: Page) => page.locator('.verktyg')
    const modal = (page: Page) => page.locator('.modal')
    const meny = (page: Page) => page.locator('.meny').first()
    const arbetsyta = (page: Page) => page.locator('.arbetsyta')

    /* ================= 1. Kom igång ================= */

    test('tomma läget', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('button', { name: L('Öppna exempelfil') })).toBeVisible()
      await bild(page, page, 'tomt-lage')
    })

    test('hela fönstret', async ({ page }) => {
      await oppnaExempel(page)
      await bild(page, page, 'oversikt-app')
    })

    test('smalt fönster', async ({ page }) => {
      // Under 1100 px blir verktygspanelen en låda över tabellen. Bilden visar
      // Städa öppen som låda.
      await page.setViewportSize({ width: 900, height: 640 })
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Städa'), exact: true }).click()
      const lada = page.locator('.lada--hoger')
      await expect(lada).toBeVisible()
      await lada.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)))
      await bild(page, page, 'smalt-fonster')
    })

    /* ================= 2. Öppna och exportera ================= */

    test('importdialogen', async ({ page }) => {
      // Exempelfilen har en tom rad, så dialogen visas — den är bilden på vad
      // man får se när en fil har något att anmärka på.
      await page.goto('/')
      await page.getByRole('button', { name: L('Öppna exempelfil') }).click()
      await expect(modal(page)).toBeVisible()
      await bild(page, modal(page), 'import')
    })

    test('exportdialogen', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Exportera') }).click()
      await expect(modal(page)).toBeVisible()
      await bild(page, modal(page), 'export')
    })

    test('byt namn på en fil', async ({ page }) => {
      await oppnaExempel(page)
      await page.locator('.flik__namn').first().dblclick()
      const falt = page.getByRole('textbox', { name: new RegExp(`^${L('Nytt namn för {0}').split('{0}')[0]}`) })
      await falt.fill('Kunder 2024')
      await bild(page, page.locator('.flikrad'), 'flik-byt-namn')
    })

    /* ================= 3. Tabellen ================= */

    /** Färgar en cell via cellmenyn. */
    async function farga(page: Page, cell: string, farg: string) {
      await page.getByRole('gridcell', { name: cell, exact: true }).first().click({ button: 'right' })
      await meny(page).getByRole('menuitem', { name: L('Färg'), exact: true }).hover()
      await page.locator('.meny--under .meny__post', { hasText: new RegExp(`^${L(farg)}$`) }).click()
      await expect(page.locator('.toast')).toHaveCount(0, { timeout: 15_000 })
    }

    test('kolumnmenyn', async ({ page }) => {
      await oppnaExempel(page)
      await kolumnmeny(page, 'Registrerad')
      await bild(page, meny(page), 'kolumnmeny')
    })

    test('sortering', async ({ page }) => {
      await oppnaExempel(page)
      // Två nivåer, den andra på färg — så att panelen visar båda grunderna.
      await farga(page, 'Örebro', 'Röd')
      await farga(page, 'Boden', 'Grön')
      await page.getByRole('button', { name: L('Sortera'), exact: true }).click()
      await expect(panel(page)).toBeVisible()
      await page.getByRole('button', { name: L('＋ Lägg till nivå') }).click()
      await panel(page).locator('select').first().selectOption({ label: 'Status' })
      await page.getByRole('button', { name: L('＋ Lägg till nivå') }).click()
      await panel(page).locator('select').nth(1).selectOption({ label: 'Ort' })
      await panel(page).locator('.nivarad').nth(1).getByRole('radio', { name: L('Färg') }).click()
      await bild(page, panel(page), 'sortera')
    })

    test('färg', async ({ page }) => {
      await oppnaExempel(page)
      // Kolumner som syns utan att rulla i sidled, så färgerna hamnar i bild.
      await farga(page, 'Erik Öberg', 'Röd')
      await farga(page, 'Åsa Öhman', 'Grön')
      await farga(page, 'Ida Ängström', 'Gul')
      // Kolumnfärgen ligger under Mer i kolumnmenyn.
      await kolumnmeny(page, 'E-post')
      await meny(page).getByRole('menuitem', { name: borjar('Mer') }).hover()
      await page.locator('.meny--under').getByRole('menuitem', { name: borjar('Kolumnfärg') }).hover()
      await page.locator('.meny--under').last().locator('.meny__post', { hasText: new RegExp(`^${L('Blå')}$`) }).click()
      await page.getByRole('gridcell', { name: 'Anna Karlsson', exact: true }).first().click()
      await bild(page, arbetsyta(page), 'farg')
    })

    test('filter', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: new RegExp(`^${L('Filter')}`) }).click()
      await expect(panel(page)).toBeVisible()
      await page.getByRole('button', { name: L('＋ Lägg till regel') }).click()
      const regel = page.locator('.regel').first()
      await regel.locator('select').first().selectOption({ label: 'Ort' })
      await regel.locator('select').nth(1).selectOption({ label: L('är') })
      await regel.locator('.regel__varde').first().fill('Malmö')
      await expect(page.locator('.filterrad .chip')).toBeVisible()
      await bild(page, panel(page), 'filter')
    })

    test('dubbletter', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Dubbletter'), exact: true }).click()
      await expect(panel(page)).toBeVisible()
      // Hela raden hittar ingenting — det är Namn och E-post som gör det.
      // Nyckelns kolumner är chips med en dold kryssruta, så chippet klickas.
      for (const namn of ['Kundnr', 'Registrerad', 'Postnr', 'Ort', 'Belopp', 'Status']) {
        const chip = panel(page).locator('.slaihop__chips .chip', { hasText: new RegExp(`^${namn}$`) })
        if (await chip.locator('input').isChecked()) await chip.click()
      }
      await expect(page.locator('.verktyg__underrubrik')).toContainText('2')
      await bild(page, panel(page), 'dubbletter')
    })

    test('sökraden', async ({ page }) => {
      await oppnaExempel(page)
      await page.keyboard.press('Control+f')
      await expect(page.locator('.sokrad')).toBeVisible()
      await page.locator('.sokrad input').first().fill('oberg')
      await bild(page, page.locator('.sokrad'), 'sok')
    })

    /* ================= 4. Städa och skriva om ================= */

    test('kolumnverktygen', async ({ page }) => {
      await oppnaExempel(page)
      await kolumnmeny(page, 'Registrerad')
      await page.getByRole('menuitem', { name: L('Verktyg för kolumnen…') }).click()
      await expect(panel(page)).toBeVisible()
      await expect(panel(page).locator('.kolverktyg__kort--passar').first()).toBeVisible()
      await bild(page, panel(page), 'kolumnverktyg')
    })

    test('städa', async ({ page }) => {
      await oppnaExempel(page)
      // Statuskolumnen blandar skiftläge, så panelen får något att räkna när
      // den ställs på just den kolumnen.
      await page.getByRole('gridcell', { name: 'Vilande', exact: true }).first().click()
      await page.getByRole('button', { name: L('Städa'), exact: true }).click()
      await expect(panel(page)).toBeVisible()
      await panel(page).getByRole('radio', { name: Lf('Kolumnen {0}', 'Status') }).click()
      await expect(panel(page).locator('.stadkort').first()).toBeVisible()
      await bild(page, panel(page), 'stada')
    })

    test('datum', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Registrerad', 'Datum…')
      await bild(page, panel(page), 'datum')
    })

    test('tal', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Belopp', 'Tal…')
      await bild(page, panel(page), 'tal')
    })

    test('telefon', async ({ page }) => {
      await page.goto('/')
      await page.locator('input[type=file]').first().setInputFiles({
        name: 'telefoner.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(TELEFONFIL, 'utf-8'),
      })
      await vantaInFil(page, 1)
      await expect(page.locator('.statusrad')).toContainText('5')
      await oppnaVerktyg(page, 'Telefon', 'Telefon…')
      await bild(page, panel(page), 'telefon')
    })

    test('e-post till namn', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'E-post', 'E-post → namn…')
      await bild(page, panel(page), 'epost')
    })

    test('dela kolumnen', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Namn', 'Dela kolumnen…')
      // Spökkolumnerna i rutnätet är hela poängen, så den här bilden tar med
      // tabellen bredvid panelen.
      await expect(page.locator('.rubrik--spoke')).toHaveCount(2)
      await bild(page, arbetsyta(page), 'dela')
    })

    test('bygg kolumn ur mall', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Namn', 'Bygg kolumn ur mall…')
      await falt(page, 'Mall').locator('input').first().fill('{Namn}, {Ort}')
      await expect(page.locator('.rubrik--spoke')).toHaveCount(1)
      await bild(page, panel(page), 'slaihop-kolumner')
    })

    test('räkna', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Belopp', 'Räkna…')
      await page.getByLabel(L('Formel'), { exact: true }).fill('{Belopp} * 1,25')
      await bild(page, panel(page), 'rakna')
    })

    test('sök och ersätt', async ({ page }) => {
      await oppnaExempel(page)
      await oppnaVerktyg(page, 'Status', 'Sök och ersätt…')
      await falt(page, 'Sök efter').locator('input').first().fill('Vilande')
      await falt(page, 'Ersätt med').locator('input').first().fill('Pausad')
      await bild(page, panel(page), 'ersatt')
    })

    /* ================= 5. Sammanfatta och analysera ================= */

    test('gruppera och summera', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Sammanfatta…') }).click()
      await expect(modal(page)).toBeVisible()
      await bild(page, modal(page), 'gruppera')
    })

    test('kolumnöversikt', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Översikt'), exact: true }).click()
      await expect(page.locator('.oversikt')).toBeVisible()
      await bild(page, page, 'kolumnoversikt')
    })

    /* ================= 6. Flera filer ================= */

    test('jobbkorten', async ({ page }) => {
      await oppnaParet(page)
      await kryssaParet(page)
      await bild(page, page.locator('.jobbval'), 'jobbkort')
    })

    test('hämta kolumner, steg ett', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Hämta kolumner')
      await expect(page.locator('.slaihop')).toBeVisible()
      // Namn ↔ Name lämnar rader över, så alla tre rutorna överst har något att säga.
      await namnparet(page)
      await bild(page, page, 'slaihop')
    })

    test('hämta kolumner, steg två', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Hämta kolumner')
      await namnparet(page)
      await page.getByRole('button', { name: L('Nästa: vad ska hämtas →') }).click()
      await expect(page.locator('.slaihop__chips').first()).toBeVisible()
      await bild(page, page, 'slaihop-steg2')
    })

    test('hämta kolumner, resultatet', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Hämta kolumner')
      await namnparet(page)
      await page.getByRole('button', { name: L('Nästa: vad ska hämtas →') }).click()
      await page.getByRole('button', { name: L('Nästa: se resultatet →') }).click()
      await expect(page.getByRole('button', { name: L('Hämta kolumnerna') })).toBeVisible()
      await bild(page, page, 'slaihop-resultat')
    })

    test('förhandsgranskning', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Hämta kolumner')
      await namnparet(page)
      await page.getByRole('button', { name: L('Nästa: vad ska hämtas →') }).click()
      await page.getByRole('button', { name: L('Nästa: se resultatet →') }).click()
      await page.getByRole('button', { name: L('Förhandsgranska') }).click()
      await expect(page.locator('.forhandsgranskning')).toBeVisible()
      await bild(page, page.locator('.forhandsgranskning'), 'forhandsgranska')
    })

    test('beta av resten', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Hämta kolumner')
      // Namn ↔ Name lämnar rader över — och det är dem verkstaden handlar om.
      await namnparet(page)
      await page.getByRole('button', { name: L('Nästa: vad ska hämtas →') }).click()
      await page.getByRole('button', { name: L('Nästa: se resultatet →') }).click()
      await page.getByRole('button', { name: L('Beta av resten…') }).click()
      await expect(page.locator('.verkstad')).toBeVisible()
      await bild(page, page, 'verkstad')
    })

    test('lägg ihop rader, steg för steg', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Lägg ihop rader')
      await expect(page.locator('.kombinera')).toBeVisible()
      await bild(page, page, 'kombinera')
    })

    test('lägg ihop rader, listan', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Lägg ihop rader')
      await expect(page.locator('.kombinera')).toBeVisible()
      await page.locator('.val__knapp', { hasText: L('Lista') }).click()
      await expect(page.locator('.aliasrad').first()).toBeVisible()
      await bild(page, page, 'kombinera-lista')
    })

    test('jämför', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Jämför')
      await expect(page.locator('.jamfor')).toBeVisible()
      // Nya vyn är förvalet. Kundnumren skiljer sig överallt, så de två par
      // som säger något är Namn ↔ Name och E-post ↔ mail: först bort med det
      // förvalda paret, sedan läggs paren till som man gör det för hand —
      // en kolumn ur varje fil.
      for (const bort of await page.getByRole('button', { name: L('Ta bort kolumnparet') }).all()) await bort.click()
      for (const [v, h] of [['Namn', 'Name'], ['E-post', 'mail']]) {
        await page.getByRole('button', { name: L('＋ Lägg till par') }).click()
        await page.locator('.jamforny__bricka', { hasText: new RegExp(`^${v}$`) }).click()
        await page.locator('.jamforny__bricka', { hasText: new RegExp(`^${h}$`) }).click()
      }
      await expect(page.locator('.jamforny__parkort')).toHaveCount(2)
      await bild(page, page, 'jamfor')
    })

    test('uppdatera ur fil', async ({ page }) => {
      await oppnaParet(page)
      await oppnaJobb(page, 'Uppdatera ur fil')
      await expect(page.locator('.uppdatera')).toBeVisible()
      // Förslaget räcker: E-post = mail som nyckel och Namn ← Name som
      // kolumn, med fem ändringar i listan.
      await expect(page.locator('.uppdatera__tabell tbody tr')).toHaveCount(5)
      await bild(page, page, 'uppdatera')
    })

    /* ================= 7. Spara arbetet ================= */

    test('minnet', async ({ page }) => {
      await oppnaExempel(page)
      // Minnet är avstängt från början; slå på det i inställningarna, så att
      // Kom ihåg? lägger in kolumnen direkt.
      await page.getByRole('button', { name: L('Inställningar'), exact: true }).click()
      const dialog = page.getByRole('dialog', { name: L('Inställningar') })
      await dialog.getByRole('radiogroup', { name: L('Minnet') }).getByRole('radio', { name: L('På') }).click()
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      // Ta bort en kolumn och be verktyget komma ihåg det.
      await kolumnmeny(page, 'Postnr')
      await page.getByRole('menuitem', { name: L('Ta bort kolumnen') }).click()
      await page.locator('.toast').getByRole('button', { name: L('Kom ihåg?') }).click()
      await expect(page.locator('.toast')).toHaveCount(0, { timeout: 15_000 })
      await page.getByRole('button', { name: L('Minnet'), exact: true }).click()
      await expect(panel(page)).toBeVisible()
      await bild(page, panel(page), 'minnet')
    })

    test('profiler', async ({ page }) => {
      await oppnaExempel(page)
      // En profil utan steg är en tom lista. Ett datumsteg räcker för att
      // dialogen ska visa vad den faktiskt sparar.
      await oppnaVerktyg(page, 'Registrerad', 'Datum…')
      await page.getByRole('button', { name: L('Tillämpa'), exact: true }).click()
      await expect(panel(page)).toHaveCount(0)
      await page.getByRole('button', { name: L('Profiler…') }).click()
      await expect(modal(page)).toBeVisible()
      await bild(page, modal(page), 'profiler')
    })

    test('börja om', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('● Allt lokalt') }).click()
      await expect(modal(page)).toBeVisible()
      await bild(page, modal(page), 'borja-om')
    })

    /* ================= 8. Genvägar och inställningar ================= */

    test('kommandopaletten', async ({ page }) => {
      await oppnaExempel(page)
      await page.keyboard.press('Control+k')
      await expect(page.locator('.palett')).toBeVisible()
      await bild(page, page.locator('.palett'), 'palett')
    })

    test('inställningar', async ({ page }) => {
      await oppnaExempel(page)
      await page.getByRole('button', { name: L('Inställningar'), exact: true }).click()
      const dialog = page.getByRole('dialog', { name: L('Inställningar') })
      await expect(dialog).toBeVisible()
      await bild(page, dialog, 'installningar')
    })
  })
}
