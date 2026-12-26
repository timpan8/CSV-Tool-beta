import { normalizeAlways, stripDiacritics } from '../core/locale/sv.js'
import { STADNINGAR } from '../core/ops/clean.js'
import { PIVOT_AKTIV } from '../funktioner.js'
import { VERKTYG, type Verktygsnamn } from './verktyg.js'
import { FARGER, fargetikettGement } from './fargetikett.js'
import { t, tf } from './sprak.js'
import type { MenyPost } from './parts.js'
import { matcharGenvag, visaGenvag, type Genvag } from './kommandon/genvagar.js'

/**
 * Kommandoregistret.
 *
 * Verktygsraden, kolumnmenyn, radmenyn och inspektören hade var sin kopia av
 * ungefär samma åtgärder, och paletten hade blivit en femte om den byggts för
 * hand. Listan här är i stället den enda: paletten visar den, menyerna hämtar
 * sina poster ur den med `tillMenypost`, och tangentbordet kör den med
 * `korGenvag`. En genväg som står i en meny är därför alltid en genväg som
 * fungerar — det var inte sant förut, när cellmenyn skrev `Ctrl+X` och ingen
 * tangenthanterare kände till X.
 *
 * Sökningen är bokstavlig, precis som sök & ersätt: alla ord i frågan måste
 * finnas i kommandots text. Ingen luddig matchning, eftersom en palett som
 * gissar fel kör fel kommando — och till skillnad från ett förslag i en lista
 * går det inte att granska först.
 */

export interface Kommando {
  id: string
  etikett: string
  /** Rubrik i listan: Fil, Tabell, Kolumn, Städa, Verktyg, Rader, Visa. */
  grupp: string
  /** Extra sökord — engelska namn och synonymer som inte står i etiketten. */
  ord?: string
  /** Kanonisk form, `Mod+Shift+V`. Visas med `visaGenvag`, körs med `korGenvag`. */
  genvag?: Genvag
  /** Fler tangenter som kör samma sak och inte visas: Ctrl+Skift+Z för Gör om. */
  genvagar?: Genvag[]
  /**
   * Om genvägen får gå igång medan fokus ligger i ett textfält. Ångra,
   * exportera och sök gör det; kopiera och töm gör det inte, för där betyder
   * tangenterna något annat i fältet.
   */
  iFalt?: boolean
  beskrivning?: string
  kor: () => void
}

export interface Kommandolage {
  harFil: boolean
  /** Den öppna filens namn, för kommandot som döper om den. */
  filnamn: string | null
  /** Namnet på kolumnen kommandona gäller, eller null. */
  kolumn: string | null
  kolumnDold: boolean
  harMarkering: boolean
  kanAngra: boolean
  kanGoraOm: boolean
  begransadVy: boolean
  /** Den parkerade verkstadens filnamn, eller null när ingen finns att ta upp. */
  parkerad: string | null
}

export interface Kommandohandlare {
  oppnaFil: () => void
  klistraSomFil: () => void
  klippUt: () => void
  kopiera: () => void
  klistraIn: () => void
  fyllNedat: () => void
  tomMarkering: () => void
  markeraAllt: () => void
  dopOmFil: () => void
  exportera: () => void
  profiler: () => void
  sok: () => void
  sortera: () => void
  filter: () => void
  dubbletter: () => void
  slaIhop: () => void
  jamfor: () => void
  lopnummer: () => void
  fortsattVerkstad: () => void
  kombinera: () => void
  mall: () => void
  sammanfatta: () => void
  pivot: () => void
  oversikt: () => void
  visaAllaRader: () => void
  stada: (id: string) => void
  verktyg: (namn: Verktygsnamn) => void
  dopOm: () => void
  duplicera: () => void
  vaxlaDold: () => void
  fargaMarkering: (farg: number) => void
  kolumnfarg: (farg: number) => void
  taBortKolumn: () => void
  infogaKolumn: () => void
  filtreraKolumn: () => void
  visaOgiltiga: () => void
  infogaRadOvan: () => void
  infogaRadUnder: () => void
  dupliceraRader: () => void
  taBortRader: () => void
  tommaRader: () => void
  tommaKolumner: () => void
  angra: () => void
  goraOm: () => void
  vaxlaTema: () => void
  vaxlaSprak: () => void
  vaxlaVerktygsfalt: () => void
  installningar: () => void
  glomSparat: () => void
  borjaOm: () => void
}

export function byggKommandon(lage: Kommandolage, h: Kommandohandlare): Kommando[] {
  const ut: Kommando[] = []
  const lagg = (k: Kommando) => ut.push(k)
  const kol = lage.kolumn

  lagg({ id: 'oppna', grupp: t('Fil'), etikett: t('Öppna fil…'), ord: 'open csv excel', kor: h.oppnaFil })
  lagg({
    id: 'klistrasomfil',
    grupp: t('Fil'),
    etikett: t('Klistra in som ny fil'),
    genvag: 'Mod+Shift+V',
    iFalt: true,
    ord: 'paste urklipp klippbord ny flik dokument',
    beskrivning: t(
      'Öppnar det du kopierat som en egen flik i stället för att skriva in det i tabellen du står i.',
    ),
    kor: h.klistraSomFil,
  })
  lagg({
    id: 'glomsparat',
    grupp: t('Fil'),
    etikett: t('Glöm sparade filer'),
    ord: 'rensa radera lagring återställ privat clear storage',
    beskrivning: t(
      'Tömmer det verktyget sparat i webbläsaren. Flikarna du har öppna står kvar.',
    ),
    kor: h.glomSparat,
  })
  lagg({
    id: 'borjaom',
    grupp: t('Fil'),
    etikett: t('Börja om…'),
    ord: 'rensa allt stäng nollställ minne töm reset start om',
    beskrivning: t(
      'Stänger alla filer, kastar en påbörjad sammanslagning och tömmer webbläsarens lagring. Sidan laddas om.',
    ),
    kor: h.borjaOm,
  })
  if (lage.harFil) {
    lagg({
      id: 'dopomfil',
      grupp: t('Fil'),
      etikett: tf('Byt namn på filen {0}…', lage.filnamn ?? ''),
      ord: 'rename flik tab döp namn',
      beskrivning: t('Namnet följer med till exporten och till Excel-bladet.'),
      kor: h.dopOmFil,
    })
    lagg({
      id: 'exportera',
      grupp: t('Fil'),
      etikett: t('Exportera…'),
      genvag: 'Mod+S',
      iFalt: true,
      ord: 'spara ladda ner xlsx csv export save',
      kor: h.exportera,
    })
    lagg({
      id: 'profiler',
      grupp: t('Fil'),
      etikett: t('Profiler…'),
      ord: 'spara arbetsgång kör om upprepa makro',
      beskrivning: t('Spara den här filens arbetsgång och kör om den på nästa fil.'),
      kor: h.profiler,
    })

    lagg({ id: 'sok', grupp: t('Tabell'), etikett: t('Sök…'), genvag: 'Mod+F', iFalt: true, ord: 'find', kor: h.sok })
    lagg({ id: 'sortera', grupp: t('Tabell'), etikett: t('Sortera…'), ord: 'ordning sort', kor: h.sortera })
    lagg({ id: 'filter', grupp: t('Tabell'), etikett: t('Filter…'), ord: 'urval regler', kor: h.filter })
    lagg({
      id: 'dubbletter',
      grupp: t('Tabell'),
      etikett: t('Dubbletter…'),
      ord: 'dubletter duplicates upprepade',
      kor: h.dubbletter,
    })
    lagg({
      id: 'lopnummer',
      grupp: t('Tabell'),
      etikett: t('Lägg till kolumn med löpnummer'),
      ord: 'radnummer id index numrera nummer ordning nr row number',
      beskrivning: t(
        'En ny kolumn först i filen med 1, 2, 3 … i radernas nuvarande ordning. Numret följer med vid export, så det går att sortera tillbaka.',
      ),
      kor: h.lopnummer,
    })
    lagg({
      id: 'slaihop',
      grupp: t('Tabell'),
      etikett: t('Slå ihop med en annan fil…'),
      ord: 'matcha merge join koppla',
      beskrivning: t('Rader som hör ihop läggs sida vid sida, matchat på en nyckel.'),
      kor: h.slaIhop,
    })
    lagg({
      id: 'jamfor',
      grupp: t('Tabell'),
      etikett: t('Jämför med en annan fil…'),
      ord: 'diff compare skillnad jämförelse kolumner',
      beskrivning: t('Två kolumner mot varandra, rad för rad eller var som helst: lika, skiljer sig, saknas.'),
      kor: h.jamfor,
    })
    if (lage.parkerad !== null) {
      // Bara när det finns något att gå tillbaka till. En post som nästan
      // alltid är avstängd lär sig man att hoppa över, och då hittar man den
      // inte den gången den betyder något.
      lagg({
        id: 'fortsatt-verkstad',
        grupp: t('Tabell'),
        etikett: t('Fortsätt beta av resten…'),
        ord: 'verkstad rest kvar matcha beta omatchade',
        beskrivning: tf('Tar upp den påbörjade sammanslagningen {0} igen.', lage.parkerad),
        kor: h.fortsattVerkstad,
      })
    }
    lagg({
      id: 'sammanfatta',
      grupp: t('Tabell'),
      etikett: t('Gruppera och summera…'),
      ord: 'summa summera antal snitt medel grupp group by aggregera sammanfatta total',
      beskrivning: t('En rad per grupp: summa Belopp per Ort, antal ordrar per kund.'),
      kor: h.sammanfatta,
    })
    if (PIVOT_AKTIV)
      lagg({
        id: 'pivot',
        grupp: t('Tabell'),
        etikett: t('Pivot…'),
        ord: 'pivot korstabell crosstab matris nivåer träd överblick två ledder',
        beskrivning: t('Gruppera åt två håll i en egen vy. Datat rörs inte.'),
        kor: h.pivot,
      })
    lagg({
      id: 'oversikt',
      grupp: t('Tabell'),
      etikett: t('Kolumnöversikt…'),
      ord: 'översikt sammanfattning profil vad innehåller filen overview',
      beskrivning: t('Alla kolumner med ifyllnad, unika värden, problem och förslag.'),
      kor: h.oversikt,
    })
    lagg({
      id: 'kombinera',
      grupp: t('Tabell'),
      etikett: t('Kombinera filer…'),
      ord: 'stapla lägg på varandra append',
      beskrivning: t('Filerna läggs på varandra, kolumner som betyder samma sak i samma spalt.'),
      kor: h.kombinera,
    })
    lagg({
      id: 'mall',
      grupp: t('Tabell'),
      etikett: t('Fyll en mall med data…'),
      ord: 'mall rubriker form template mapping',
      beskrivning: t(
        'En fil med bara rubriker bestämmer formen, data hämtas ur de filer du väljer.',
      ),
      kor: h.mall,
    })
    if (lage.begransadVy) {
      lagg({
        id: 'visaalla',
        grupp: t('Tabell'),
        etikett: t('Visa alla rader'),
        ord: 'rensa filter sökning',
        kor: h.visaAllaRader,
      })
    }

    lagg({
      id: 'markeraallt',
      grupp: t('Markering'),
      etikett: t('Markera allt'),
      genvag: 'Mod+A',
      ord: 'select all',
      kor: h.markeraAllt,
    })
    if (lage.harMarkering) {
      lagg({ id: 'klipput', grupp: t('Markering'), etikett: t('Klipp ut'), genvag: 'Mod+X', ord: 'cut', kor: h.klippUt })
      lagg({ id: 'kopiera', grupp: t('Markering'), etikett: t('Kopiera'), genvag: 'Mod+C', ord: 'copy', kor: h.kopiera })
      lagg({
        id: 'klistrain',
        grupp: t('Markering'),
        etikett: t('Klistra in'),
        genvag: 'Mod+V',
        ord: 'paste',
        beskrivning: t('Skriver in det du kopierat i tabellen, från den markerade cellen.'),
        kor: h.klistraIn,
      })
      lagg({ id: 'fyllnedat', grupp: t('Markering'), etikett: t('Fyll nedåt'), genvag: 'Mod+D', ord: 'fill down', kor: h.fyllNedat })
      lagg({ id: 'tom', grupp: t('Markering'), etikett: t('Töm'), genvag: 'Delete', ord: 'clear radera', kor: h.tomMarkering })
    }

    if (lage.harMarkering) {
      for (const s of STADNINGAR) {
        lagg({
          id: `stada:${s.id}`,
          grupp: t('Städa'),
          etikett: t(s.etikett),
          beskrivning: t(s.beskrivning),
          ord: 'text trimma blanksteg versaler gemener',
          kor: () => h.stada(s.id),
        })
      }
    }

    if (kol !== null) {
      for (const v of VERKTYG) {
        lagg({
          id: `verktyg:${v.namn}`,
          grupp: t('Verktyg'),
          etikett: tf('{0} i {1}…', t(v.etikett).replace(/…$/, ''), kol),
          ord: v.namn,
          kor: () => h.verktyg(v.namn),
        })
      }

      lagg({ id: 'dopom', grupp: t('Kolumn'), etikett: tf('Byt namn på {0}…', kol), genvag: 'F2', ord: 'rename döp', kor: h.dopOm })
      lagg({ id: 'dupl', grupp: t('Kolumn'), etikett: tf('Duplicera {0}', kol), ord: 'kopiera', kor: h.duplicera })
      lagg({
        id: 'dolj',
        grupp: t('Kolumn'),
        etikett: tf(lage.kolumnDold ? 'Visa {0}' : 'Dölj {0}', kol),
        ord: 'hide show',
        kor: h.vaxlaDold,
      })
      lagg({ id: 'tabortkol', grupp: t('Kolumn'), etikett: tf('Ta bort {0}', kol), ord: 'radera delete', kor: h.taBortKolumn })
      lagg({ id: 'infogakol', grupp: t('Kolumn'), etikett: t('Infoga en ny kolumn'), ord: 'lägg till', kor: h.infogaKolumn })
      lagg({ id: 'filtrerakol', grupp: t('Kolumn'), etikett: tf('Filtrera på {0}…', kol), kor: h.filtreraKolumn })
      lagg({
        id: 'ogiltiga',
        grupp: t('Kolumn'),
        etikett: tf('Visa ogiltiga värden i {0}', kol),
        ord: 'problem fel',
        kor: h.visaOgiltiga,
      })
    }

    if (lage.harMarkering) {
      for (const f of FARGER) {
        lagg({
          id: `farg:${f.farg}`,
          grupp: t('Färg'),
          etikett: tf('Färga markeringen {0}', fargetikettGement(f.farg)),
          ord: 'färg color colour markera',
          kor: () => h.fargaMarkering(f.farg),
        })
      }
      lagg({
        id: 'farg:0',
        grupp: t('Färg'),
        etikett: t('Ta bort färg från markeringen'),
        ord: 'färg color colour',
        kor: () => h.fargaMarkering(0),
      })
    }
    if (kol !== null) {
      for (const f of FARGER) {
        lagg({
          id: `kolfarg:${f.farg}`,
          grupp: t('Färg'),
          etikett: tf('Kolumnfärg på {0}: {1}', kol, fargetikettGement(f.farg)),
          ord: 'färg color colour rubrik etikett',
          kor: () => h.kolumnfarg(f.farg),
        })
      }
      lagg({
        id: 'kolfarg:0',
        grupp: t('Färg'),
        etikett: tf('Ta bort kolumnfärgen på {0}', kol),
        ord: 'färg color colour',
        kor: () => h.kolumnfarg(0),
      })
    }

    if (lage.harMarkering) {
      lagg({ id: 'radovan', grupp: t('Rader'), etikett: t('Infoga rad ovanför'), kor: h.infogaRadOvan })
      lagg({ id: 'radunder', grupp: t('Rader'), etikett: t('Infoga rad nedanför'), kor: h.infogaRadUnder })
      lagg({ id: 'dupllrad', grupp: t('Rader'), etikett: t('Dubblera markerade rader'), kor: h.dupliceraRader })
      lagg({ id: 'tabortrad', grupp: t('Rader'), etikett: t('Ta bort markerade rader'), kor: h.taBortRader })
    }
    lagg({ id: 'tommarader', grupp: t('Rader'), etikett: t('Ta bort helt tomma rader'), ord: 'städa', kor: h.tommaRader })
    lagg({
      id: 'tommakolumner',
      grupp: t('Rader'),
      etikett: t('Ta bort helt tomma kolumner'),
      ord: 'städa',
      kor: h.tommaKolumner,
    })

    if (lage.kanAngra) {
      lagg({ id: 'angra', grupp: t('Visa'), etikett: t('Ångra'), genvag: 'Mod+Z', iFalt: true, ord: 'undo', kor: h.angra })
    }
    if (lage.kanGoraOm) {
      lagg({ id: 'goraom', grupp: t('Visa'), etikett: t('Gör om'), genvag: 'Mod+Y', genvagar: ['Mod+Shift+Z'], iFalt: true, ord: 'redo', kor: h.goraOm })
    }
  }

  lagg({
    id: 'installningar',
    grupp: t('Visa'),
    etikett: t('Inställningar…'),
    genvag: 'Mod+,',
    iFalt: true,
    ord: 'settings tema täthet verktygsfält språk lagring om version',
    kor: h.installningar,
  })
  lagg({ id: 'tema', grupp: t('Visa'), etikett: t('Byt ljust eller mörkt läge'), ord: 'dark light tema', kor: h.vaxlaTema })
  lagg({
    id: 'sprak',
    grupp: t('Visa'),
    // Etiketten säger vad klicket *gör*, inte var man är. Den svenska texten
    // är därför "byt till engelska", och dess engelska motsvarighet är "switch
    // to Swedish" — samma knapp, sett från två håll.
    etikett: t('Byt språk till engelska'),
    ord: 'language english svenska sprak byt',
    beskrivning: t(
      'Gränssnittets text byter språk. Sortering, tal och datum följer alltid svenska regler.',
    ),
    kor: h.vaxlaSprak,
  })
  lagg({
    id: 'verktygsfalt',
    grupp: t('Visa'),
    etikett: t('Byt verktygsfältets placering'),
    ord: 'toolbar lodrätt rad vertikal horisontell',
    beskrivning: t('Som rad under flikarna, eller lodrätt till vänster om kolumnerna.'),
    kor: h.vaxlaVerktygsfalt,
  })
  return ut
}

/** Text utan skiftläge och prickar, för sökning. */
function nyckel(text: string): string {
  return stripDiacritics(normalizeAlways(text)).toLocaleLowerCase('sv')
}

/**
 * Filtrerar kommandon på en fråga.
 *
 * Alla ord i frågan måste finnas någonstans i kommandots text. `ta bort kol`
 * hittar alltså "Ta bort kolumnen Ort" utan att man behöver träffa ordningen.
 */
export function sokKommandon(kommandon: readonly Kommando[], fraga: string): Kommando[] {
  const ord = nyckel(fraga).split(/\s+/).filter((o) => o !== '')
  if (ord.length === 0) return [...kommandon]
  return kommandon.filter((k) => {
    const text = nyckel(`${k.grupp} ${k.etikett} ${k.ord ?? ''}`)
    return ord.every((o) => text.includes(o))
  })
}

/** Kommandot som en menypost, med genvägen skriven på plattformens sätt. */
export function tillMenypost(k: Kommando, extra: Partial<MenyPost> = {}): MenyPost {
  return {
    etikett: k.etikett,
    genvag: k.genvag === undefined ? undefined : visaGenvag(k.genvag),
    kor: k.kor,
    ...extra,
  }
}

/**
 * Kör kommandot vars genväg tangenttryckningen är. Sant om något kördes.
 *
 * `iTextfalt` säger om fokus ligger i ett fält där tangenterna betyder något
 * annat; bara kommandon märkta `iFalt` går igång där.
 */
export function korGenvag(kommandon: readonly Kommando[], e: KeyboardEvent, iTextfalt: boolean): boolean {
  for (const k of kommandon) {
    const alla = k.genvag === undefined ? k.genvagar ?? [] : [k.genvag, ...(k.genvagar ?? [])]
    if (!alla.some((g) => matcharGenvag(e, g))) continue
    if (iTextfalt && !k.iFalt) return false
    e.preventDefault()
    k.kor()
    return true
  }
  return false
}
