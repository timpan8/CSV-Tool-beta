import type { ColumnId } from '../../core/types.js'
import { fargToken } from '../../core/frame/farg.js'
import { STADNINGAR } from '../../core/ops/clean.js'
import type { Riktning } from '../../core/ops/sort.js'
import type { Sessionslage } from '../../state/matchning.js'
import { FARGER, fargetikett } from '../fargetikett.js'
import type { MenyPost } from '../parts.jsx'
import { formatCount } from '../../core/locale/sv.js'
import { t, tf } from '../sprak.js'

/*
 * Menyerna som inte behöver skalets tillstånd: de får sina handlingar som
 * argument och bygger posterna. Menyerna som läser rutnätets läge bor i
 * `menyposter.ts`.
 */

export function stadMeny(
  stada: (id: string) => void,
  rader: { tommaRader: () => void; tommaKolumner: () => void },
): (MenyPost | 'avdelare')[] {
  return [
    ...STADNINGAR.map((s): MenyPost => ({
      etikett: t(s.etikett),
      kor: () => stada(s.id),
    })),
    'avdelare',
    { etikett: t('Ta bort helt tomma rader'), kor: rader.tommaRader },
    { etikett: t('Ta bort helt tomma kolumner'), kor: rader.tommaKolumner },
  ]
}

/**
 * De tre sätten att sätta ihop flera filer.
 *
 * De låg tidigare som två knappar i verktygsraden — *Slå ihop* och
 * *Kombinera* — två ord för nästan samma sak och omöjliga att skilja åt utan
 * att prova. Här står de under varandra med en rad som säger vad som händer
 * med raderna, och mallen får en egen ingång i stället för att gömma sig i en
 * väljare inne i kombineringsvyn.
 */
export function flerfilsmeny(handlers: {
  slaIhop: () => void
  jamfor: () => void
  kombinera: () => void
  mall: () => void
  session: Sessionslage
  aterta: () => void
}): (MenyPost | 'avdelare')[] {
  return [
    {
      etikett: t('Slå ihop…'),
      skal: t('rader som hör ihop läggs sida vid sida, matchat på en nyckel'),
      kor: handlers.slaIhop,
    },
    {
      etikett: t('Jämför…'),
      skal: t('två kolumner mot varandra: vad är lika, vad skiljer sig, vad saknas'),
      kor: handlers.jamfor,
    },
    {
      etikett: t('Kombinera…'),
      skal: t('filerna läggs på varandra, kolumner som betyder samma sak i samma spalt'),
      kor: handlers.kombinera,
    },
    {
      etikett: t('Fyll en mall med data…'),
      skal: t('en fil med bara rubriker bestämmer formen, data hämtas ur de filer du väljer'),
      kor: handlers.mall,
    },
    'avdelare',
    {
      etikett: t('Fortsätt beta av resten…'),
      /*
       * Filnamnen och inte antalet kvar. Att räkna fram antalet kräver en hel
       * grundmatchning över båda filerna — `byggNycklar` normaliserar varje
       * kolumns hela ordbok, och det gäller även med urval — och det är inte
       * ett svep man lägger i vägen för en nedfälld meny. Siffran står inne i
       * verkstaden, där man ändå ska titta.
       *
       * Tre lägen och inte två: att ingen session finns och att sessionens fil
       * är stängd är olika saker, och det andra kostar användaren arbete.
       */
      skal: handlers.session.lage === 'ingen' ? undefined : handlers.session.namn,
      inaktiv:
        handlers.session.lage === 'ingen'
          ? t('Ingen påbörjad sammanslagning att gå tillbaka till.')
          : handlers.session.lage === 'stangd'
            ? tf(
                'Filerna är stängda, så det finns inga rader att beta av. {0} beslut gick förlorade med dem — en fil som öppnas igen är en ny fil för verktyget, så besluten går inte att återansluta.',
                handlers.session.ogjort,
              )
            : undefined,
      kor: handlers.aterta,
    },
  ]
}

/**
 * Färgmenyn: paletten som poster, med en ruta i färgen före namnet, och
 * *Ta bort färg* sist. `aktiv` markerar den färg som gäller nu, där det
 * finns en — kolumnfärgen har en, en markering har många.
 */
export function fargmeny(valj: (farg: number) => void, aktiv?: number): (MenyPost | 'avdelare')[] {
  return [
    ...FARGER.map(
      (f): MenyPost => ({
        etikett: fargetikett(f.farg),
        farg: fargToken(f.farg),
        ...(aktiv !== undefined ? { aktiv: aktiv === f.farg } : {}),
        kor: () => valj(f.farg),
      }),
    ),
    'avdelare',
    { etikett: t('Ta bort färg'), kor: () => valj(0) },
  ]
}

export function radMeny(handlers: {
  infogaFore: () => void
  infogaEfter: () => void
  duplicera: () => void
  farga: (farg: number) => void
  taBort: () => void
}): (MenyPost | 'avdelare')[] {
  return [
    { etikett: t('Infoga rad ovanför'), kor: handlers.infogaFore },
    { etikett: t('Infoga rad nedanför'), kor: handlers.infogaEfter },
    { etikett: t('Dubblera markerade rader'), kor: handlers.duplicera },
    { etikett: t('Färga raden'), undermeny: fargmeny(handlers.farga) },
    'avdelare',
    { etikett: t('Ta bort markerade rader'), fara: true, kor: handlers.taBort },
  ]
}

export function kolumnMeny(
  id: ColumnId,
  handlers: {
    dopOm: (id: ColumnId) => void
    duplicera: (id: ColumnId) => void
    vaxlaDold: (id: ColumnId) => void
    /** Antal dolda kolumner i filen, och sättet att visa dem alla igen. */
    dolda: number
    visaDolda: () => void
    infogaFore: (id: ColumnId) => void
    infogaEfter: (id: ColumnId) => void
    lopnummer: () => void
    flyttaForst: (id: ColumnId) => void
    flyttaSist: (id: ColumnId) => void
    anpassaBredd: (id: ColumnId) => void
    kolumnfarg: (id: ColumnId, farg: number) => void
    fargaAlla: (id: ColumnId, farg: number) => void
    /** Kolumnens nuvarande etikettfärg, 0 för ingen. */
    farg: number
    visaOgiltiga: (id: ColumnId) => void
    /** Öppnar verktygsstället med kolumnens verktyg överst. */
    verktyg: (id: ColumnId) => void
    filtrera: (id: ColumnId) => void
    /** Kolumnens namn, för de poster som nämner den. */
    namn: string
    sammanfatta: (id: ColumnId) => void
    sortera: (id: ColumnId, riktning: Riktning) => void
    laggSortering: (id: ColumnId) => void
    /** Öppnar sorteringspanelen — vägen till flera nivåer och färg. */
    sorteraFlera: (id: ColumnId) => void
    sortriktning: Riktning | null
    taBort: (id: ColumnId) => void
    dold: boolean
    /**
     * Kolumnerna i markeringen när den spänner över flera och den klickade
     * är en av dem; tom annars. Då gäller Dölj och Ta bort dem alla.
     */
    markerade: ColumnId[]
    taBortFlera: (ider: ColumnId[]) => void
    doljFlera: (ider: ColumnId[]) => void
    /**
     * Regelposterna, när kolumnen är byggd ur en mall. Tom lista annars.
     *
     * De ligger i kolumnmenyn och inte i cellmenyn: en mall hör till
     * kolumnen, och cellmenyn är kortare med flit.
     */
    regel: (MenyPost | 'avdelare')[]
  },
): (MenyPost | 'avdelare')[] {
  /*
   * Det vanliga överst, resten under *Mer*.
   *
   * Menyn hade tjugo poster och nådde under fönsterkanten; det man gör
   * varje dag — sortera, filtrera, byta namn, dölja — stod blandat med det
   * man gör en gång per fil. Nu är det sju rader och en undermeny.
   */
  const flera = handlers.markerade.length >= 2 ? handlers.markerade.length : 0
  return [
    {
      etikett: t('Sortera A→Ö'),
      aktiv: handlers.sortriktning === 'stigande',
      kor: () => handlers.sortera(id, 'stigande'),
    },
    {
      etikett: t('Sortera Ö→A'),
      aktiv: handlers.sortriktning === 'fallande',
      kor: () => handlers.sortera(id, 'fallande'),
    },
    { etikett: t('Filtrera på kolumnen…'), kor: () => handlers.filtrera(id) },
    { etikett: t('Verktyg för kolumnen…'), kor: () => handlers.verktyg(id) },
    'avdelare',
    { etikett: t('Byt namn…'), genvag: 'F2', kor: () => handlers.dopOm(id) },
    flera
      ? { etikett: tf('Dölj de {0} kolumnerna', formatCount(flera)), kor: () => handlers.doljFlera(handlers.markerade) }
      : {
          etikett: t(handlers.dold ? 'Visa kolumnen' : 'Dölj kolumnen'),
          kor: () => handlers.vaxlaDold(id),
        },
    'avdelare',
    {
      etikett: t('Mer'),
      // Utan förklaringsrader, och de parvisa valen hopfällda: menyn ska
      // gå att överblicka, inte läsas.
      undermeny: [
        { etikett: t('Lägg till som sorteringsnivå'), kor: () => handlers.laggSortering(id) },
        { etikett: tf('Gruppera på {0}…', handlers.namn), kor: () => handlers.sammanfatta(id) },
        { etikett: t('Visa rader som inte går att tolka'), kor: () => handlers.visaOgiltiga(id) },
        ...(handlers.dolda > 0 ? [{ etikett: tf('Visa dolda kolumner ({0})', formatCount(handlers.dolda)), kor: handlers.visaDolda }] : []),
        'avdelare',
        { etikett: t('Duplicera kolumnen'), kor: () => handlers.duplicera(id) },
        {
          etikett: t('Infoga tom kolumn'),
          undermeny: [
            { etikett: t('Till vänster'), kor: () => handlers.infogaFore(id) },
            { etikett: t('Till höger'), kor: () => handlers.infogaEfter(id) },
          ],
        },
        { etikett: t('Lägg till kolumn med löpnummer'), kor: () => handlers.lopnummer() },
        'avdelare',
        {
          etikett: t('Flytta'),
          undermeny: [
            { etikett: t('Först'), kor: () => handlers.flyttaForst(id) },
            { etikett: t('Sist'), kor: () => handlers.flyttaSist(id) },
          ],
        },
        { etikett: t('Anpassa bredden efter innehållet'), kor: () => handlers.anpassaBredd(id) },
        {
          etikett: t('Kolumnfärg'),
          undermeny: [
            ...fargmeny((f) => handlers.kolumnfarg(id, f), handlers.farg),
            'avdelare',
            {
              etikett: t('Färga alla celler'),
              undermeny: fargmeny((f) => handlers.fargaAlla(id, f)),
            },
          ],
        },
        ...(handlers.regel.length > 0 ? (['avdelare', ...handlers.regel] as (MenyPost | 'avdelare')[]) : []),
      ],
    },
    'avdelare',
    flera
      ? { etikett: tf('Ta bort de {0} kolumnerna', formatCount(flera)), fara: true, kor: () => handlers.taBortFlera(handlers.markerade) }
      : { etikett: t('Ta bort kolumnen'), fara: true, kor: () => handlers.taBort(id) },
  ]
}
