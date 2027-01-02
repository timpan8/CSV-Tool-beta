/**
 * Användarguidens innehåll, på svenska.
 *
 * Samma text som `docs/ANVANDARGUIDE.md`, men strukturerad: guiden vet
 * skillnaden på ett steg, en sak som är värt att veta, och ett före→efter.
 * Markdown kan bara skriva alla tre som stycken, och sidan kan därför ge dem
 * var sin form — numrerade steg, en egen lista under en tunn linje, två rutor
 * bredvid varandra — utan att någon behöver hålla formateringen i huvudet.
 *
 * Filen läses av `guide.html` som ett vanligt skript, inte som en modul: en
 * modul är korsursprung från `file://` och skulle göra sidan blank för den
 * som bara öppnar filen från disk.
 *
 * `tests/unit/guide.test.ts` vaktar att den här filen och den svenska/engelska
 * motsvarigheten har samma avsnitt, och att varje `img` finns i
 * `docs/bilder/sv/`. Lägger du till ett avsnitt här ska det också finnas i
 * markdown-guiden — det är samma guide, inte två.
 *
 * Fälten:
 *   lead    — brödtext, med **fet**, `kod` och *kursiv*
 *   steps   — "Så gör du", numrerade
 *   notes   — "Värt att veta", punkter
 *   legend  — numrerad förklaring som hör ihop med bildens siffror
 *   before  / after — två rutor med samma antal rader
 *   table   — { head, rows }
 *   kbd     — [tangent, vad den gör]
 *   warn    — röd ruta, för det som inte går att ångra
 *   img     — filnamn i docs/bilder/sv/, cap är dess bildtext
 *   imgWidth — maxbredd i pixlar för smala bilder; utan den blir en liten
 *             dialogruta uppblåst till hela spaltbredden och ser suddig ut
 */
window.GUIDE_SV = {
  lang: 'sv',
  title: 'Användarguide',
  tagline: 'CSV-verkstan, ett verktyg i taget. Varje avsnitt säger vad verktyget gör, hur du kör det och vad som är värt att veta — inget mer.',
  facts: [
    { k: 'Inget lämnar datorn', v: 'Filen öppnas i webbläsaren och stannar där. Sidan får inte ens göra ett nätverksanrop.' },
    { k: 'Inget ändras i tysthet', v: 'Varje verktyg visar siffror och exempel innan det körs, och Ctrl+Z tar tillbaka.' }
  ],
  ui: {
    search: 'Sök i guiden…',
    noHits: 'Inga träffar',
    contents: 'Innehåll',
    steps: 'Så gör du',
    notes: 'Värt att veta',
    top: 'Till toppen',
    close: 'Stäng',
    zoom: 'Klicka för att förstora',
    prev: 'Föregående',
    next: 'Nästa',
    inThisSection: 'I det här avsnittet'
  },
  groups: [
    {
      id: 'kom-igang', t: 'Kom igång', sub: 'Första filen, och vad du tittar på',
      sections: [
        {
          id: 'oppna-forsta', t: 'Öppna din första fil', img: 'tomt-lage.png',
          cap: 'Tomma läget: släpp en fil var som helst, eller öppna exempelfilen.',
          lead: 'Släpp en fil var som helst i fönstret, eller klicka **Välj fil…**. Vill du bara prova finns **Öppna exempelfil** — sexton rader stökig svensk data där varje verktyg har något att bita i — och **Öppna två filer att slå ihop**, som öppnar ett kund- och ett orderregister som hör ihop.',
          notes: [
            'Öppnar CSV, TXT, TSV och Excel (`.xlsx`). Flera filer samtidigt blir flera flikar.',
            'Ingen fil laddas upp någonstans. Allt arbete sker i din webbläsare.'
          ]
        },
        {
          id: 'skarmen', t: 'Så ser skärmen ut', img: 'oversikt-app.png',
          cap: 'Hela fönstret med exempelfilen öppen.',
          lead: 'Sex områden, och de ligger alltid på samma ställe.',
          legend: [
            { t: 'App-raden', d: 'Filens ärenden: öppna, profiler, exportera. Längst till höger språkvalet och kugghjulet.' },
            { t: 'Flikraden', d: 'En flik per öppen fil, med en kryssruta på varje. Kryssa i två flikar, så visas jobbkorten för det som går att göra med två filer.' },
            { t: 'Redigeringsfältet', d: 'Ångra och gör om, sedan det som ändrar vyn (sortera, filter, dubbletter), sedan verktygen (verktyg för kolumnen, städa, minnet), och sist det som svarar på frågor om filen (sammanfatta, översikt).' },
            { t: 'Tabellen', d: 'Tar resten av fönstret. Varje rubrik har en kolumnmeny (⋮), och den är ingången till det mesta som rör en kolumn.' },
            { t: 'Panelen', d: 'Till höger, och bara när du öppnat något: ett verktyg, filtret, sorteringen. Stäng den, så har tabellen hela bredden igen.' },
            { t: 'Statusraden', d: 'Nederst: antal rader, sortering, snabbsumma för markeringen, och ● Allt lokalt.' }
          ]
        },
        {
          id: 'smala-fonster', t: 'Smala fönster', img: 'smalt-fonster.png',
          cap: 'Ett smalt fönster: tabellen tar hela bredden och verktyget ligger som en låda över den.',
          lead: 'Är fönstret smalare än 1100 pixlar — en halv skärm, eller en liten laptop — ligger panelen inte bredvid tabellen utan som en **låda** som skjuts in över den när du öppnar ett verktyg.',
          notes: [
            'Krysset, `Escape`, **Avbryt** eller **Tillämpa** stänger lådan, som vanligt.',
            'App-raden och redigeringsfältet rullar i sidled när de inte får plats. Dra fönstret brett igen, så står panelen bredvid tabellen som förut.'
          ]
        }
      ]
    },
    {
      id: 'oppna-exportera', t: 'Öppna och exportera', sub: 'In i verkstan och ut igen',
      sections: [
        {
          id: 'oppna-en-fil', t: 'Öppna en fil', img: 'import.png',
          cap: 'Importdialogen visas när filen har något att anmärka på — här en tom rad.',
          steps: [
            'Släpp filen i fönstret, eller **Öppna** i app-raden.',
            'Är filen rak och ren öppnas den direkt, och notisen säger vad som gissades: avgränsare och teckenkodning. **Ändra…** i notisen öppnar dialogen ändå. Har filen något att anmärka på — en tom rad, en trasig rad, tecken som inte ser rätt ut — visas dialogen först, med gissningen och en förhandsvisning.',
            'Ändra om den gissat fel, och klicka **Öppna filen**.'
          ],
          notes: [
            'Har filen svenska tecken säger dialogen rakt ut om de ser rätt ut. Gör de inte det, prova en annan teckenkodning.',
            'Trasiga rader, dubbletta rubriker och Excels `sep=;`-rad rapporteras i stället för att försvinna tyst.',
            'En Excel-arbetsbok med flera blad låter dig välja blad. Datum blir `ÅÅÅÅ-MM-DD` och tal får det decimaltecken du väljer.'
          ]
        },
        {
          id: 'exportera', t: 'Exportera', img: 'export.png',
          cap: 'Exportdialogen med format och radval.',
          steps: [
            '**Exportera** i app-raden, eller `Ctrl+S`.',
            'Välj format: **Excel-fil (.xlsx)**, **CSV, Excel-vänlig**, **CSV, komma + UTF-8** eller **CSV, eget**.',
            'Välj om **alla rader** eller bara de som visas ska med, och om dolda kolumner ska följa med.',
            'Klicka **Exportera**.'
          ],
          notes: [
            'Excel är förvalt: det är det enda formatet som både behåller `01234` som `01234` och skriver talkolumner som riktiga tal, så att `SUMMA` fungerar.',
            'Väljer du **CSV, eget** får du styra avgränsare, teckenkodning, BOM och radslut var för sig.'
          ]
        },
        {
          id: 'klistra-in', t: 'Klistra in som en ny fil',
          lead: 'Har du kopierat en hel tabell någon annanstans ifrån öppnar `Ctrl+Skift+V` den som en egen flik i stället för att skriva in den i tabellen du står i.',
          notes: [
            '`Ctrl+C` kopierar markeringen som TSV, alltså det Excel förstår. `Ctrl+V` klistrar in TSV eller CSV.',
            'Är det inklistrade större än markeringen frågar verktyget om det ska lägga till plats, klippa av, eller öppna som en egen fil. Det klipper aldrig av i tysthet.',
            'Inklistringarna heter `Inklistrat 1`, `Inklistrat 2` och så vidare, så två inklistrade flikar går att skilja åt.'
          ]
        },
        {
          id: 'byt-namn', t: 'Byt namn på en fil', img: 'flik-byt-namn.png', imgWidth: 520,
          cap: 'Flikraden med namnfältet öppet.',
          lead: 'Namnet på fliken är filens namn: exporten föreslår det, och Excel-bladet heter så.',
          steps: [
            'Dubbelklicka på flikens namn, skriv det nya och tryck `Enter`. `Escape` ångrar.',
            'Eller högerklicka på fliken → **Byt namn…**, eller sök *byt namn på filen* i kommandopaletten.'
          ],
          notes: [
            'Krockar namnet med en annan öppen flik får det ett löpnummer, som `kunder (2).csv`.',
            'Namnet är utseende, inte data: det hamnar inte i ångra-historiken, men det sparas till nästa gång.'
          ]
        }
      ]
    },
    {
      id: 'tabellen', t: 'Tabellen', sub: 'Ordna, gallra och hitta',
      sections: [
        {
          id: 'kolumnmenyn', t: 'Kolumnmenyn', img: 'kolumnmeny.png', imgWidth: 300,
          cap: 'Kolumnmenyn: det vanliga direkt, resten under Mer.',
          lead: 'Klicka `⋮` i en rubrik, eller högerklicka på den. Menyn är kort med flit: det du gör ofta står direkt, resten ligger under **Mer**.',
          table: {
            head: ['Post', 'Gör'],
            rows: [
              ['Sortera A→Ö · Ö→A', 'Sorterar på kolumnen. Riktningen står i ord som passar typen: minst först, äldst först.'],
              ['Filtrera på kolumnen…', 'Öppnar filterpanelen med en regel på kolumnen färdig att fylla i.'],
              ['Verktyg för kolumnen…', 'Öppnar verktygspanelen för kolumnen.'],
              ['Byt namn… · Dölj kolumnen · Ta bort kolumnen', 'Som de låter. F2 i rubriken byter namn.'],
              ['Mer ›', 'Lägg till som sorteringsnivå, Gruppera på kolumnen, Visa rader som inte går att tolka, Visa dolda kolumner, Duplicera, Infoga tom kolumn, Lägg till kolumn med löpnummer, Flytta, Anpassa bredden, Kolumnfärg, Färga alla celler.']
            ]
          },
          notes: [
            '**Dolda kolumner**: så fort något är dolt dyker knappen **Dolda kolumner (N)** upp i redigeringsfältet, med en rad per kolumn och **Visa alla**. Samma sak finns under **Mer → Visa dolda kolumner (N)** i kolumnmenyn, och i Kolumnöversikten visar ett klick på en dold kolumn den igen.',
            'Högerklick på en **cell** ger cellmenyn: färg, filtrera på just det värdet, verktygen för kolumnen, och **Raden** med infoga, dubblera och ta bort.',
            'Markerar du flera kolumner (skift-klick på rubrikerna) gäller cellmenyn alla: **Slå ihop de N kolumnerna…** eller ta bort dem på en gång.'
          ]
        },
        {
          id: 'sortera', t: 'Sortera', img: 'sortera.png',
          cap: 'Sorteringspanelen med två nivåer, varav en på färg.',
          lead: 'Flernivåsortering med svensk ordning: `Öberg` efter `Zetterlund`, och `Kund 2` före `Kund 10`. I första hand en kolumn, i andra hand en annan — och en nivå kan gå på cellernas färg i stället för deras värde.',
          steps: [
            'Klicka på en kolumnrubrik. Skift-klicka i nästa rubrik för att lägga till en nivå till. Kolumnmenyn har samma sak som **Sortera A→Ö**, **Sortera Ö→A** och **Mer → Lägg till som sorteringsnivå**.',
            'För fler val: **Sortera** i redigeringsfältet, eller ett klick på **Sorterat:**-chippet i statusraden. Panelen visar nivåerna i prioritetsordning, med riktningen i ord — *minst först*, *äldst först*, *A→Ö*.',
            'Välj **Efter: Färg** på en nivå för att sortera på cellernas färg. Flytta nivåer med ↑ och ↓.'
          ],
          notes: [
            'Rader som är lika på nivå 1 ordnas efter nivå 2, och så vidare.',
            'Talkolumner sorteras numeriskt och datumkolumner som datum, oavsett hur de är skrivna. Tomma celler hamnar alltid sist, åt båda hållen; en nivå på färg lägger de ofärgade sist av samma skäl.',
            'Rättar du en cell efter att ha sorterat ligger raden kvar under markören. Statusraden erbjuder **Sortera om** när du är klar.',
            'En sortering du vill ha i nästa fil också sparas med **Spara sorteringen i Minnet…** längst ned i panelen. Se Minnet.'
          ]
        },
        {
          id: 'farg', t: 'Färg', img: 'farg.png',
          cap: 'Tabellen med färgade celler och en färgad kolumnrubrik.',
          lead: 'Sju färger att markera med: celler, rader eller en hel kolumn. Färgen är en markering för ögat — och något att sortera på.',
          steps: [
            'Markera cellerna, högerklicka → **Färg** och välj en färg. **Ta bort färg** tar bort den.',
            'Högerklicka på ett radnummer → **Färga raden** för hela raden.',
            'Kolumnmenyn → **Mer → Kolumnfärg** ger rubriken en färg, som en etikett för att hitta kolumnen. **Färga alla celler** ligger bredvid.'
          ],
          notes: [
            'Cellfärgen är ett ångra-steg och följer med i Excel-exporten som en fyllning. En CSV har ingen plats för färg, och exportdialogen säger det.',
            'Färgerna finns kvar när du öppnar sidan nästa gång, och följer med när rader hämtas till en annan fil eller delas till rader.',
            '**Sortera** kan ordna raderna efter färg, och **Jämför** färgar skillnaderna åt dig.'
          ]
        },
        {
          id: 'filter', t: 'Filter', img: 'filter.png',
          cap: 'Filterpanelen med en regel på Ort.',
          lead: 'Ett filter är en lista med regler. Varje regel går att stänga av utan att tas bort.',
          steps: [
            '**Filter** i redigeringsfältet → **＋ Lägg till regel**. Snabbare: kolumnmenyn → **Filtrera på kolumnen…**, eller högerklick på en cell → **Filtrera på ”värdet”**.',
            'Välj kolumn, operator och värde. Reglerna visas som chips ovanför tabellen.',
            'Välj om **alla regler måste stämma** eller om **någon räcker**.'
          ],
          notes: [
            'Operatorerna följer kolumnens typ: storleksjämförelser och `mellan` finns bara på tal och datum.',
            '**Visa i stället de rader filtret döljer** vänder urvalet — det enklaste sättet att upptäcka att du sorterat bort fel saker.',
            'När urvalet stämmer gör **Gör urvalet permanent** det: behåll bara de som visas, eller ta bort dem. Båda går att ångra.',
            'En tom cell matchar bara `är tom`. Den är inte ”inte Malmö”, den är okänd.',
            'Ett filter du använder varje månad sparas med **Spara filtret i Minnet…** längst ned i panelen. Se Minnet.'
          ]
        },
        {
          id: 'dubbletter', t: 'Dubbletter', img: 'dubbletter.png',
          cap: 'Dubblettpanelen med Namn och E-post som nyckel: siffrorna först, kolumnerna som chips.',
          lead: 'Hittar rader som är lika i de kolumner du väljer — nästan alltid det du vill, eftersom två poster om samma person brukar skilja sig på ett löpnummer eller ett datum.',
          steps: [
            '**Dubbletter** i redigeringsfältet. Panelen börjar med siffrorna: hur många grupper, och hur många rader en rensning skulle ta bort.',
            'Under **Rader räknas som lika när de stämmer i** står kolumnerna som chips. Klicka bort det som får skilja sig — löpnumret, datumet — tills grupperna är de du menar.',
            '**Visa** växlar mellan alla rader och bara dubbletterna, grupperade med en linje emellan.',
            'Välj vilken rad som ska stanna och klicka **Ta bort**.'
          ],
          notes: [
            '**Fler val** rymmer **Strunta i** VERSALER och extra blanksteg vid jämförelsen, och **Vid borttagning, behåll** den första eller den sista raden **i filens ordning**, inte i den du råkar titta på.',
            'Skiljer sig raderna utanför nyckeln säger panelen det, så att du inte kastar en rad som bar uppgifter den andra saknar. Klicka på ringen vid radnumret för den rad som ska stanna i varje grupp.',
            '**Lika kolumner** längre ned listar kolumner som till största del har samma värden som en annan — oftast samma fält två gånger. **Lägg intill** ställer dem bredvid varandra, och **Färga i tabellen** ger varje par en egen ton i rubrik och celler.',
            'Rubrikerna bär små märken av sig själva: `N× dubblett` på en kolumn som borde vara unik men har upprepningar, och `≈` på en kolumn som liknar en annan. Märket är en knapp. Vill du slippa dem finns **Märken i rubrikerna** i inställningarna.'
          ]
        },
        {
          id: 'sok', t: 'Sök', img: 'sok.png',
          cap: 'Sökraden med träffräknare.',
          lead: '`Ctrl+F` söker accentokänsligt: `oberg` hittar `Öberg`. Träffarna markeras och räknas.'
        },
        {
          id: 'angra', t: 'Ångra och gör om',
          lead: '`Ctrl+Z` ångrar, `Ctrl+Y` gör om — på allt. Knapparna längst till vänster i redigeringsfältet gör detsamma, och siffran på **Ångra** säger hur många steg det finns att backa.',
          notes: ['Ett verktyg som körts över flera kolumner backas som ett enda steg.']
        }
      ]
    },
    {
      id: 'stada', t: 'Städa och skriva om', sub: 'Verktygen som skriver om värden',
      intro: 'Verktygen som skriver om värden ligger samlade i **en panel per kolumn**, med det som passar kolumnens innehåll överst. Städpanelen tar det som brukar behöva göras med text innan den går att jämföra.',
      introNotes: [
        'Alla verktygen fungerar likadant: de ritar förslaget i dina egna celler medan du ställer in, och ändrar ingenting förrän du klickar **Tillämpa**.',
        '`Bara ändrade` och `Bara problem` filtrerar fram just de raderna. `Ctrl+Z` tar tillbaka.',
        'Datum, tal, telefon och sök & ersätt kör över **hela markeringen**: markera tolv månadskolumner med skift-klick på rubrikerna, högerklicka och kör en gång.'
      ],
      sections: [
        {
          id: 'verktyg-for-kolumnen', t: 'Verktyg för kolumnen', img: 'kolumnverktyg.png',
          cap: 'Verktygspanelen för en datumkolumn: det som passar överst, resten i grupper.',
          lead: 'En panel per kolumn, med det som passar kolumnens innehåll överst.',
          steps: [
            'Kolumnmenyn → **Verktyg för kolumnen…**, eller **Verktyg** i redigeringsfältet för kolumnen du står i. Högerklick på en cell har samma post.',
            'Överst står **Passar den här kolumnen**: det verktyg som läst innehållet och har något att säga — *14 av 16 går att läsa som datum, i 4 format*. Resten står i grupper: **Skriv om värdena** (Datum, Tal, Telefon), **Dela upp och slå ihop** (Dela kolumnen, Dela till rader, Slå ihop kolumner), **Nya kolumner ur den här** (E-post → namn, Bygg kolumn ur mall, Räkna) och **Byt ut** (Sök och ersätt).',
            'Klicka ett kort, så öppnas verktyget i samma panel.'
          ]
        },
        {
          id: 'stada-panel', t: 'Städa', img: 'stada.png',
          cap: 'Städpanelen för kolumnen Status: varje kort säger hur många celler det skulle röra.',
          lead: 'Det som brukar behöva göras med text innan den går att jämföra: blanksteg, skiftläge, tomma rader. **Städa** i redigeringsfältet.',
          steps: [
            'Välj **Vad som städas**: hela filen, eller kolumnen du står i.',
            'Varje kort säger hur många celler det skulle röra. Det som inte skulle ändra något står som *rent* och går inte att kryssa i.',
            'Kryssa i det du vill ha gjort, läs **Så här blir det**, och klicka **Städa**.'
          ],
          table: {
            head: ['Kort', 'Gör'],
            rows: [
              ['Trimma blanksteg', 'Tar bort blanksteg först och sist'],
              ['Slå ihop dubbla mellanslag', 'Flera mellanslag blir ett'],
              ['Ta bort osynliga tecken', 'Nollbreddstecken, hårda mellanslag, uppdelade bokstäver'],
              ['VERSALER · gemener · Stor Första Bokstav', 'Ändrar skiftläge — Anna-Lena och O’Brien klarar sig. Bara per kolumn.'],
              ['Ta bort helt tomma rader · kolumner', 'Det som inte har något i sig alls']
            ]
          },
          notes: [
            'Rader och kolumner som ligger i Minnet och finns i den här filen står under **Ur Minnet**, förkryssade.',
            'Hela städningen är ett ångra-steg.'
          ]
        },
        {
          id: 'datum', t: 'Datum', img: 'datum.png',
          cap: 'Datumverktyget listar de format kolumnen faktiskt innehåller, med antal och exempel ur din fil.',
          lead: 'Skriver om blandade datumformat till ett enda.',
          steps: [
            'Verktyg för kolumnen → **Datum**.',
            'Panelen listar de format kolumnen faktiskt innehåller, med antal och exempel ur din fil.',
            'Välj **Skriv om till**, t.ex. `ÅÅÅÅ-MM-DD`. Tabellen visar `före → efter` direkt.',
            'Klicka **Tillämpa**.'
          ],
          before: { label: 'Blandat i filen', items: ['2026-08-27', '27/8 2026', '27 aug 2026', '45231'] },
          after: { label: 'Efter Tillämpa', items: ['2026-08-27', '2026-08-27', '2026-08-27', '2026-08-27'] },
          notes: [
            '`03/04/2026` kan vara 3 april eller 4 mars. Verktyget letar först efter bevis i kolumnen och frågar bara när inget finns.',
            'Exceldatum som ligger kvar som serienummer (`45231`) tolkas bara om du kryssar i det.',
            'Kryssa i **Lägg resultatet i en ny kolumn** om du vill behålla både `2026-08-27 12:55` och `2026-08-27`.',
            'Rader som inte går att tolka kan lämnas som de är, skrivas `OGILTIGT` eller tömmas — du väljer.'
          ]
        },
        {
          id: 'tal', t: 'Tal', img: 'tal.png',
          cap: 'Talverktyget skalar av kr, procent och tusentalsavgränsare.',
          lead: 'Gör text som ser ut som tal till riktiga tal.',
          steps: [
            'Verktyg för kolumnen → **Tal**.',
            'Välj **decimalkomma** eller **decimalpunkt**, och hur många decimaler.',
            'Klicka **Tillämpa**.'
          ],
          before: { label: 'Text i filen', items: ['1 240,50 kr', '(1 240,50)', '1240–', '12 %'] },
          after: { label: 'Riktiga tal', items: ['1240,50', '−1240,50', '−1240,00', '12,00'] },
          notes: [
            'Skalar av `kr`, `%` och tusentalsavgränsare, och läser bokföringens `(1 240,50)` och `1240–` som negativa tal.',
            'Punktens tvetydighet hanteras som datumens: är `1.234` ett decimaltal eller ett tusental? Bevis först, fråga sedan.',
            'Kolumnen blir typad som tal, så sorteringen går den numeriska vägen och Excel-exporten skriver riktiga tal.'
          ]
        },
        {
          id: 'telefon', t: 'Telefon', img: 'telefon.png',
          cap: 'Telefonverktyget normaliserar nummer så att de går att jämföra mellan filer.',
          lead: 'Normaliserar telefonnummer så att de går att jämföra mellan filer.',
          steps: [
            'Verktyg för kolumnen → **Telefon**.',
            'Välj vilket land nummer utan landskod tillhör.',
            'Välj `+46701234567` eller `0701234567`, och **Tillämpa**.'
          ],
          before: { label: 'Som det står', items: ['070-123 45 67', '0046 70 1234567', '+46 (0)70 123 45 67'] },
          after: { label: 'Normaliserat', items: ['+46701234567', '+46701234567', '+46701234567'] },
          notes: ['Ingen snygg gruppering med mellanslag — riktnumrets längd varierar, och en gissning som blir fel ser rimlig ut.']
        },
        {
          id: 'epost', t: 'E-post till namn', img: 'epost.png',
          cap: 'E-postverktyget plockar ut namn- och domändelar som nya kolumner.',
          lead: 'Plockar ut namn- och domändelar ur en adress, som **nya** kolumner bredvid.',
          steps: [
            'Verktyg för kolumnen → **E-post → namn**.',
            'Välj vad du vill ha under **Hämta**: förnamn, efternamn, båda som var sin kolumn, `Förnamn Efternamn`, domän, domän utan toppdomän eller toppdomän.',
            'Klicka **Skapa kolumnen**.'
          ],
          notes: [
            'Funktionsadresser som `info@` blir inte personer.',
            'Å, ä och ö går inte att få tillbaka ur en adress. Panelen säger det rakt ut.'
          ]
        },
        {
          id: 'dela', t: 'Dela en kolumn', img: 'dela.png',
          cap: 'De nya kolumnerna ritas som spökkolumner med streckad ram innan de skapas.',
          lead: 'Delar en kolumn i flera nya.',
          steps: [
            'Verktyg för kolumnen → **Dela kolumnen**.',
            'Välj var delningen sker: **vid varje**, **vid första**, **vid sista** förekomsten av ett tecken, eller **efter antal tecken**.',
            'Välj tecken och antal nya kolumner, och klicka **Skapa 2 kolumner**.'
          ],
          notes: [
            '**Vid sista** mellanslaget håller ihop dubbelnamn: `Anna Karlsson` och `Carl-Johan Nilsson` delas lika.',
            'Det som inte får plats hamnar i sista kolumnen i stället för att försvinna. Panelen varnar när det händer.',
            '**Efter ett mönster** är det femte sättet, och det är mallen baklänges: skriv värdet som det ser ut och sätt klamrar runt det du vill plocka ut. Texten emellan är avgränsarna, och varje klammer blir en kolumn med sitt eget namn.',
            'Att den avslutande texten måste sitta i slutet är det som städar bort `<>` på köpet — inget reguljärt uttryck behövs. Avgränsare inuti söks från vänster, precis som **Vid första**.',
            'Ett värde som inte matchar mönstret ger tomma celler och räknas som ett problem. **Bara omatchade** filtrerar fram just dem, och källkolumnen står kvar orörd, så ingenting tappas.'
          ],
          before: { t: 'Värdet', items: ['last1 first1 <last1.first1@exempel.com>'] },
          after: { t: 'Mönstret {Namn} <{E-post}> ger', items: ['Namn: last1 first1 · E-post: last1.first1@exempel.com'] }
        },
        {
          id: 'dela-till-rader', t: 'Dela till rader',
          lead: 'Delar en kolumn på höjden i stället för på bredden: **en rad per del**. Adresser klistrade ur Outlook ligger som `a <x@y>; b <z@w>; c <q@r>` i en enda cell, och de är inte tre fält på en person — de är tre personer.',
          steps: [
            'Verktyg för kolumnen → **Dela till rader**.',
            'Välj vid vilket tecken.',
            'Klicka **Skapa ny flik med 48 rader**. Antalet står på knappen.'
          ],
          notes: [
            'Resultatet blir en **ny flik**. Originalfliken rörs inte, och övriga kolumners värden följer med ner på de nya raderna.',
            'Delningen går på **det du ser**: har du filtrerat är det de raderna som delas, och panelen säger det.',
            'En cell utan avgränsare ger en oförändrad rad. Ingen rad försvinner för att en cell var tom.',
            'Klistrar du in listan som en egen fil gissar importen på semikolon — rätt för en CSV, fel för en adresslista där semikolonen skiljer *personer* och inte *fält*. Välj **Lodstreck** i importdialogen, så håller raden ihop. Det är den enda platsen valet går att göra: efteråt är den redan delad.',
            'Åt andra hållet finns **Gruppera och summera** med beräkningen *lista*. Den kapar vid femtio värden och skriver ut hur många fler det fanns, så en kapad lista aldrig ser ut som en fullständig.'
          ]
        },
        {
          id: 'slaihop-kolumner', t: 'Bygg kolumn ur mall', img: 'slaihop-kolumner.png',
          cap: 'Mallverktyget bygger en ny kolumn ur en mall, med undantag för första och sista raden.',
          lead: 'Bygger en ny kolumn ur en mall. Två saker i ett: mallen slår ihop kolumner, och den lägger en struktur runt varje värde. Allt utanför klamrarna kommer med som det står, så mallen bygger lika gärna en rad SQL som ett fullständigt namn.',
          steps: [
            'Verktyg för kolumnen → **Bygg kolumn ur mall**.',
            'Skriv mallen, t.ex. `{Förnamn} {Efternamn}` eller `(\'{Användarnamn}\'),`. **Lägg till kolumn** sätter in ett namn åt dig.',
            'Behöver sista raden se annorlunda ut — en SQL-lista saknar kommatecknet där — kryssa i **Sista raden ska se annorlunda ut** och ändra bara slutet.',
            'Klicka **Skapa kolumnen**.'
          ],
          notes: [
            'Kolumnnamn som inte finns rapporteras som ett fel i stället för att tyst bli tomma.',
            '**Städa bort luckor efter tomma värden** tar bort de dubbla mellanslag som annars uppstår när ett fält är tomt.',
            'Rutan **Så blir det** visar första, mitten- och sista raden ur din egen fil. Undantaget syns annars i två celler av tusen.',
            'Första och sista raden räknas i **den ordning du ser nu** — samma ordning som `Ctrl+C` kopierar. En fysisk tolkning hade satt kommatecknet på den sista kopierade raden.',
            '**Kolumnen minns sin mall** med **Kom ihåg mallen för kolumnen** ikryssat. Rubriken får märket `mall`, och kolumnen räknas **aldrig** om av sig själv — men när källorna ändrats blir märket gult och statusraden erbjuder **Uppdatera**, precis som *Sortera om* gör för en sorterad lista. Uppdateringen är ett enda `Ctrl+Z`.',
            'Kolumnmenyn har **Uppdatera ur mallen**, **Ändra mallen…** och **Stäng av mallen** när kolumnen har en. Döper du om en källkolumn följer mallen med; tar du bort en säger märket ifrån i stället för att kolumnen fylls med halva värden.',
            '**En avstängd mall kastas inte.** Märket bleknar till en streckad ram, statusraden tystnar och kolumnen slutar följa sina källor — men mallen ligger kvar, och **Slå på mallen igen** tar tillbaka den. Också i morgon, och också efter en omladdning: `Ctrl+Z` hjälper bara den som märker misstaget direkt.',
            '**Mallen du sist körde ligger kvar.** Fältet är förifyllt med den, och **Senast använda** visar de åtta senaste som knappar. Listan sparas i webbläsaren; *Börja om* tömmer den. Nämner den senaste en kolumn filen saknar fylls den inte i, men den finns kvar som knapp.'
          ],
          before: { t: 'Mallen', items: ["('{Namn}'),", "sista raden: ('{Namn}')"] },
          after: { t: 'Kolumnen', items: ["('Anna Karlsson'),", "('Greta Öhrn')"] }
        },
        {
          id: 'sla-ihop-kolumner', t: 'Slå ihop kolumner',
          lead: 'Samma verktyg som mallen, men för det vanligaste fallet: två eller flera kolumner som ska bli en.',
          steps: [
            'Markera kolumnerna med skift-klick på rubrikerna, i den ordning de ska sättas ihop.',
            'Högerklicka → **Slå ihop de N kolumnerna…**, eller **Verktyg** i redigeringsfältet → kortet **Slå ihop kolumner**.',
            'Mallen är förifylld med kolumnerna. Välj tecken emellan — mellanslag, komma, bindestreck, inget eller ett eget — och klicka **Skapa kolumnen**.'
          ],
          notes: [
            'Källkolumnerna står kvar. Ta bort dem efteråt om du inte vill ha dem, eller dölj dem.',
            'Behöver resultatet se annorlunda ut för tomma fält eller på sista raden har verktyget samma val som Bygg kolumn ur mall.'
          ]
        },
        {
          id: 'rakna', t: 'Räkna', img: 'rakna.png',
          cap: 'Räkneverktyget med en formel. Felet visas medan du skriver.',
          lead: 'En ny kolumn ur en formel.',
          steps: [
            'Verktyg för kolumnen → **Räkna**.',
            'Skriv formeln, t.ex. `{Antal} * {Pris}`, `RUNDA({Belopp} * 1,25; 2)` eller `{Slut} - {Start}`.',
            'Välj decimaler och decimaltecken, och klicka **Skapa kolumnen**.'
          ],
          notes: [
            'Fyra räknesätt, parenteser och funktionerna `RUNDA`, `ABS`, `MIN`, `MAX`. Felet i formeln visas medan du skriver.',
            'Tal skrivs som i filen: `1 240,50` fungerar lika bra som `1240.5`.',
            'En datumkolumn räknas som antal dagar, så `{Slut} - {Start}` ger skillnaden i dagar.',
            'Tomma celler, text som inte är tal och division med noll ger **tomt, inte noll**. En lucka går att se; en felaktig nolla gör det inte.'
          ]
        },
        {
          id: 'ersatt', t: 'Sök och ersätt', img: 'ersatt.png',
          cap: 'Sök och ersätt med bokstavlig sökning.',
          steps: [
            'Verktyg för kolumnen → **Sök och ersätt**.',
            'Skriv vad som ska sökas och vad det ska bli.',
            'Klicka **Tillämpa**.'
          ],
          notes: [
            'Bokstavlig sökning är bokstavlig: `1.5` matchar inte `125`.',
            'Kryssa i **Reguljärt uttryck** för mönster. Felet visas medan du skriver.',
            '**Hela cellen** ersätter bara när hela värdet stämmer, inte en del av det.'
          ]
        }
      ]
    },
    {
      id: 'sammanfatta', t: 'Sammanfatta och analysera', sub: 'Svar ur datat, utan att röra det',
      sections: [
        {
          id: 'gruppera', t: 'Gruppera och summera', img: 'gruppera.png',
          cap: 'Grupperingsdialogen med summa per ort. Rutan ”Så här blir det” visar resultatet medan du ställer in.',
          lead: '*Summa Belopp per Ort*, *antal ordrar per kund*, *första och sista datum per projekt* — en rad per grupp.',
          steps: [
            '**Sammanfatta…** i redigeringsfältet, eller kolumnmenyn → **Mer → Gruppera på kolumnen…** med kolumnen redan vald.',
            'Välj kolumnerna att **gruppera på**.',
            'Lägg till beräkningarna: antal rader, summa, snitt, minsta, största, antal ifyllda, antal unika, första, sista eller värdena uppradade.',
            'Rutan **Så här blir det** visar resultatet medan du ställer in. Klicka **Skapa fliken**.'
          ],
          notes: [
            'Resultatet blir en **ny flik**. Originalet rörs inte.',
            'Grupperingen går på **det du ser**: har du filtrerat till 2024 är summan 2024 års summa.',
            'En summa utan läsbara tal blir **tom, inte noll**.',
            'Rader som saknar värde i grupperingskolumnerna räknas inte in i någon grupp — de rapporteras, och **Fler val** låter dig ta med dem som en egen grupp.'
          ]
        },
        {
          id: 'kolumnoversikt', t: 'Kolumnöversikt', img: 'kolumnoversikt.png',
          cap: 'En rad per kolumn med typ, ifyllnad, unika värden och problem.',
          lead: 'Svarar på frågan man ställer innan man börjar: *vad är det här för fil?*',
          steps: [
            '**Översikt** i redigeringsfältet.',
            'En rad per kolumn med typ, ifyllnad, unika värden och problem. Dolda kolumner står med, märkta som dolda, och går att visa igen härifrån.',
            'Klicka ett förslag i högerkanten — då öppnas rätt verktyg på rätt kolumn.'
          ]
        }
      ]
    },
    {
      id: 'flera-filer', t: 'Flera filer', sub: 'Sätt ihop data ur flera källor',
      intro: 'Öppna filerna som var sin flik, och **kryssa i två av dem** i flikraden. Då visas jobbkorten ovanför tabellen, ett per jobb. Varje jobb slutar i samma val — ny fil, eller in i filen du utgick från — och har alltid en förhandsgranskning.',
      sections: [
        {
          id: 'jobbkorten', t: 'Jobbkorten', img: 'jobbkort.png',
          cap: 'Jobbkorten ovanför tabellen när två flikar är ikryssade.',
          lead: 'Fyra kort, ett per jobb. Korten följer med in i vyn, så att du ser vilket jobb du är i och kan byta utan att gå ur.',
          table: {
            head: ['Kort', 'Gör'],
            rows: [
              ['Hämta kolumner', 'Lägger till uppgifter från den ena filen i den andra, rad för rad, matchat på en nyckel. Som LETARAD, fast med facit synligt.'],
              ['Uppdatera ur fil', 'Skriver in nya värden från den ena filen i de rader som redan finns i den andra, matchat på en nyckel. Bara det som skiljer sig ändras.'],
              ['Jämför', 'Ställer kolumner mot varandra och säger vad som är lika, vad som skiljer sig och vad som saknas.'],
              ['Lägg ihop rader', 'Lägger filerna på varandra till en lista, med eller utan en mall som bestämmer formen.']
            ]
          },
          notes: [
            '**‹ Tillbaka till tabellen** stänger vyn; inställningarna ligger kvar.',
            'Med en enda fil öppen når du jobben via kommandopaletten: *Slå ihop med en annan fil…*, *Jämför med en annan fil…*.',
            'Varje jobb slutar i samma val, **Resultatet**: **Ny fil** (förval — filerna rörs inte) eller **I filen** — knappen bär filens namn — där svaret skrivs in i den fil du utgick från som ett ångra-steg. Och innan du väljer finns alltid **Förhandsgranska**.'
          ]
        },
        {
          id: 'hamta-kolumner', t: 'Hämta kolumner', img: 'slaihop.png',
          cap: 'Steg ett: regeln, de tre siffrorna och hur raderna paras. Titta i filerna längst ned.',
          lead: 'Tre steg, och du ser siffrorna ändras medan du ställer in. Steg ett svarar på **vilka rader som hör ihop**.',
          steps: [
            'Överst står vilken fil som är **stommen** och vilken den **hämtar ur**. **⇄** byter håll.',
            '**Regeln**: ett kolumnpar, `Namn = Name`. Verktyget har redan provat kolumnerna mot varandra och valt det par som ger flest träffar, och säger varför. Ändra fritt, eller **Lägg till ett par till** om samma person ska stämma på två sätt.',
            '**Jämförs** säger hur värdena bedöms: vanlig (struntar i versaler och blanksteg), teckenexakt, utan å ä ö, bara siffror, e-post mot namn, eller namn mot förnamn + efternamn. **Tomma nycklar matchar aldrig.**',
            'Läs de tre rutorna: hur många rader som **hittar sin rad**, hur många som **saknas** i den andra filen, och hur många som **finns bara** där. **Ta hand om dem ›** på en ruta öppnar Beta av resten för just de raderna; kryssrutan **Ta med dem ändå, som egna rader sist** tar med den andra filens rester.',
            '**Så här paras de** visar paren rad för rad, och **Titta i filerna** nederst visar de första raderna ur båda. Klicka en rubrik där för att använda kolumnen i regeln.',
            'Klicka **Nästa: vad ska hämtas →**.'
          ],
          notes: [
            'Matchar en rad flera säger panelen det, och du väljer: ta den första, en rad per träff, eller lämna tom.',
            '**Andra par som provades** visar vad som annars hade kunnat vara nyckeln, med sitt antal träffar.'
          ]
        },
        {
          id: 'vad-som-hamtas', t: 'Vad som hämtas', img: 'slaihop-steg2.png',
          cap: 'Steg två: kolumnerna att hämta som chips, och ett filprov med de hämtade kolumnerna.',
          lead: 'Steg två: **vilka kolumner** som ska följa med från den andra filen.',
          steps: [
            'Kolumnerna står som chips, ikryssade som förval. Klicka för att välja bort eller lägga till. Nyckelkolumnen är låst — den följer alltid med när raderna ur båda filerna tas med.',
            '**Vilka rader som kommer med**: bara stommens rader, eller alla rader ur båda filerna.',
            '**Fler val** har ett **namnprefix** för de hämtade kolumnerna, bra när båda filerna har en kolumn med samma namn.',
            'Filprovet till höger visar hur stommen ser ut med de valda kolumnerna. Klicka **Nästa: se resultatet →**.'
          ]
        },
        {
          id: 'resultatet', t: 'Resultatet av hämtningen', img: 'slaihop-resultat.png',
          cap: 'Steg tre: resultatet rad för rad, och knapparna för att köra.',
          lead: 'Steg tre visar **Så här blir resultatet** som en tabell — rader som hittade sin partner, med de hämtade kolumnerna ifyllda, och rader som inte gjorde det, med tomma celler.',
          steps: [
            'Läs raden längst ned: *Resultatet får N rader.*',
            'Välj **Resultatet**: **Ny fil** eller **I filen**.',
            'Klicka **Hämta kolumnerna**.'
          ],
          notes: [
            'Resultatet får en **Träff**-kolumn: `träff`, `ingen träff`, `flera träffar` eller *bara i den andra filen*. Den gör de omatchade raderna filtrerbara efteråt.',
            '**← Tillbaka** går till förra steget med allt kvar. **Beta av resten…** öppnar verkstaden för raderna som blev över.'
          ]
        },
        {
          id: 'forhandsgranska', t: 'Förhandsgranska', img: 'forhandsgranska.png',
          cap: 'Förhandsgranskningen: hela resultatet som tabell, utan att något sparas.',
          lead: '**Förhandsgranska** finns i foten på alla tre jobben. Den visar **hela** resultatet som en tabell, inte bara de första raderna — och sparar ingenting, varken i en ny fil eller i den du utgick från.',
          notes: [
            'Rulla, läs, leta efter raden som ser fel ut. **‹ Tillbaka till inställningarna** tar dig tillbaka med allt kvar.',
            'Är det rätt: kör jobbet från inställningarna som vanligt.'
          ]
        },
        {
          id: 'beta-av-resten', t: 'Beta av resten', img: 'verkstad.png',
          cap: 'Verkstaden: tre siffror, två restlistor och en arbetsbänk som jämför raderna fält för fält.',
          lead: 'För raderna som blev över. En hämtning slutar aldrig på hundra procent.',
          steps: [
            '**Ta hand om dem ›** på en av rutorna i steg ett, eller **Beta av resten…** i steg tre. Kommer du tillbaka senare finns **Fortsätt** i statusraden och `⟡` på fliken.',
            'Tre siffror överst: hur många som fortfarande hittar sin partner, hur många som är **kvar att titta på**, och hur många som matchar flera rader och behöver ett val.',
            'De omatchade raderna ligger som två listor. Klicka en rad i varje och jämför dem fält för fält på **arbetsbänken**, och **Para ihop**.',
            '**Prova en annan kolumn eller liknande rader** fäller ut ett nytt försök: en annan kolumn i varje fil, eller luddig likhet, och **Kör runda**. Det som då hittar sin partner försvinner ur listorna.',
            '**Skriv av allt som är kvar** när resten inte ska med. **Slå ihop** skriver resultatet.'
          ],
          notes: [
            '**Luddig likhet** finns bara här, aldrig över hela filen. Poängen visas som två tal — stavning och ordning — så att den säger *varför*.',
            'Restlistan skiljer på en rad utan partner, en rad vars nyckel är tom, och en rad som matchar flera och behöver ett val. Raderna som blev över är också märkta i tabellen, så du ser dem där.',
            'Arbetet överlever att du stänger vyn och att du laddar om sidan. **Exportera restlistorna** ger en CSV per fil att skicka vidare. **Kasta arbetet** börjar om.'
          ]
        },
        {
          id: 'lagg-ihop-rader', t: 'Lägg ihop rader', img: 'kombinera.png',
          cap: 'Steg för steg: huvudfilens kolumner till vänster, den andra filens brickor till höger, och filerna nedanför.',
          lead: 'Lägger filer **på varandra**. Tolv månadsfiler, tre säljares kundlistor — samma sorts data, men rubrikerna heter olika.',
          steps: [
            'Till vänster står **Filer att stapla** — kryssa i dem som ska med — och **Rader att ta med**: alla, eller bara de som visas nu.',
            'Vyn **Steg för steg** är förvalet. Den tar en fil i taget mot **huvudfilen**: huvudfilens kolumner står som rader, och den andra filens kolumner som brickor att dra till rätt rad. Lika namn och lika innehåll är redan parade; **Automatcha** parar resten.',
            'Under står **Så ser filerna ut**: de första raderna ur varje fil, med ✓ på de kolumner som är kopplade.',
            '**Nästa: det som blev över ›** när det finns fler filer. När allt är beslutat: klicka **Lägg ihop raderna**.'
          ],
          notes: [
            'Rubriker ljuger: `Kontakt` kan vara ett namn i den ena filen och en adress i den andra. Därför står ett av kolumnens värden under varje namn.',
            'En kolumn som bara finns i vissa filer behöver ett **beslut**: **Ta med** (tom där den saknas) eller **Hoppa över**. **Ta med alla** och **Hoppa över alla** tar dem på en gång.',
            '**Kolumn med källfilens namn** följer med som förval, eftersom radnumret börjar om för varje fil.',
            'Resultatet blir en **ny flik** om du inte väljer **I filen**.'
          ]
        },
        {
          id: 'listan-och-kartan', t: 'Listan och kartan', img: 'kombinera-lista.png',
          cap: 'Listvyn: en rad per målkolumn, grupperade efter vad som behöver ett beslut.',
          lead: '**Visning** växlar mellan tre sätt att se samma koppling. Välj det som passar hur du tänker.',
          notes: [
            '**Lista**: en rad per målkolumn, grupperad i **Behöver ett beslut**, **Beslutade** och **Finns i alla filer**. Klicka på namnet för att öppna raden och välja källkolumn per fil, ett **standardvärde** för de filer som inte ger något, eller **Samma spalt som…** om två målkolumner betyder samma sak.',
            '**Karta**: brickor per fil som du drar till rätt rad. Bra när du vill se allt på en gång.',
            '**Steg för steg**: en fil i taget mot huvudfilen, som i Lägg ihop rader.',
            'Ett standardvärde fyller bara de filer där kolumnen **saknas** — en cell som finns men är tom rörs aldrig.'
          ]
        },
        {
          id: 'mall', t: 'En mall bestämmer formen',
          lead: 'Samma jobb, men formen kommer ur en **mallfil**: ett dokument med bara rubriker, som bestämmer vilka kolumner resultatet har, vad de heter och i vilken ordning de kommer.',
          steps: [
            'Under **Resultatets form**, välj **En mall**.',
            '**Öppna mallfil…**, eller prova med **Exempelmall**. Mallen öppnas som en egen flik och står som **Målform**.',
            'Peka ut var varje målkolumn ska hämta sitt värde, och klicka **Lägg ihop raderna**.'
          ],
          notes: [
            'Exempelrader i mallen följer aldrig med, men visas som ledtråd.',
            'Kolumner som finns i filerna men inte i mallen kastas inte i tysthet — de frågas om.'
          ]
        },
        {
          id: 'jamfor', t: 'Jämför', img: 'jamfor.png',
          cap: 'Jämförelsevyn med två kolumnpar, inställningarna och skillnaderna.',
          lead: 'Ställer en kolumn mot en annan — i två filer, eller i samma fil — och säger per rad vad som är lika, vad som skiljer sig och vad som saknas. Svaret skrivs som färg i cellerna, som en resultatkolumn, eller båda.',
          steps: [
            'Överst står vilka filer som jämförs. Välj andra i rullgardinerna; samma fil två gånger jämför två kolumner i en fil.',
            '**Kolumner som jämförs**: **＋ Lägg till par** och klicka en kolumn i varje fil, eller **Automatcha** för att para kolumner med samma värden eller liknande namn. Varje par bedöms för sig, och har sitt eget sätt att jämföra: vanligt, teckenexakt, utan å ä ö eller bara siffror.',
            '**Inställningar**: **Raderna möts** rad mot rad (rad 1 mot rad 1, i den ordning du ser raderna) eller *finns någonstans* (varje värde letas upp var som helst i den andra kolumnen); **Färga cellerna**; **Resultatkolumn** i vänsterfilen, i båda, eller ingen.',
            'Räknarna på varje par — *lika*, *skiljer sig*, *saknas* — och listan **Skillnaderna** uppdateras medan du ställer in. Klicka **Jämför**.'
          ],
          notes: [
            'Rad mot rad går på det du ser: sortera båda flikarna på samma nyckel först, så möts rätt rader.',
            'Lika färgas grönt, skiljer sig rött och saknas orange. Lika är avstängt som förval — det är skillnaderna man letar efter.',
            'Resultatkolumnen innehåller `lika`, `skiljer sig`, `saknas` eller `båda tomma`, går att filtrera på, och sorterar från lika till saknas. I uppslagsläget står antalet träffar med.',
            'Med **Ny fil** skrivs färg och kolumn i en kopia; med **I filen** i flikarna själva, och `Ctrl+Z` där tar tillbaka båda. Notisen efter körningen har ett **Ångra** som backar allihop.',
            '**Klassisk** uppe till höger är den äldre vyn med rullgardiner och kryssrutor. Samma jämförelse, annan form.'
          ]
        },
        {
          id: 'uppdatera', t: 'Uppdatera ur fil', img: 'uppdatera.png',
          cap: 'Uppdatera ur fil med nyckeln, kolumnerna som uppdateras och ändringarna.',
          lead: 'En lista du arbetar med, och en nyare fil med aktuella värden för en del av raderna. Verktyget skriver in de nya värdena i de rader som redan finns, matchat på en nyckel, och rör ingenting annat.',
          steps: [
            'Överst står vilken fil som är **listan** och vilken den **uppdateras ur**. **⇄** byter håll.',
            '**Rader hör ihop när de stämmer i**: nyckeln, till exempel `Användarnamn = Username`. Förslaget är det par som ger flest träffar. Räknarna säger hur många rader som hittar sin rad, hur många som saknas i uppdateringen (de rörs inte) och hur många som bara finns i uppdateringen.',
            '**Kolumner som uppdateras**: `Slutdatum ← Slutdatum`. Kolumner med samma namn föreslås. Varje par visar hur många celler som ändras och hur många som redan är lika.',
            '**Ändringarna** listar varje cell som skulle skrivas, med nyckeln, kolumnen, före och efter. **Uppdatera N celler** skriver dem.'
          ],
          notes: [
            'Ett tomt värde i uppdateringen tömmer inte cellen om du inte kryssar i det: tomt i en export betyder oftare okänt än raderat.',
            'De ändrade cellerna färgas gula, så att de går att hitta efteråt. Krysset går att slå av.',
            'Rader som bara finns i uppdateringen hoppas över som förval, eller läggs till sist i listan med nyckeln och de uppdaterade kolumnerna ifyllda.',
            'Matchar en rad flera rader i uppdateringen tas den första, och det står i räknarna.',
            '**Ny fil** skriver i en kopia; **I filen** skriver i listan själv, som ett enda `Ctrl+Z`.'
          ]
        }
      ]
    },
    {
      id: 'spara', t: 'Spara arbetet', sub: 'Minnet, profiler, flikar och att börja om',
      sections: [
        {
          id: 'minnet', t: 'Minnet', img: 'minnet.png',
          cap: 'Minnespanelen med en regel: ta bort kolumnen Postnr.',
          lead: 'Samma exportfil kommer varje vecka, och samma kolumn ska bort varje gång. Minnet är listan över sådant — och det lär sig bara när du säger till.',
          steps: [
            'Slå på det under **Minnet** i inställningarna, eller första gången notisen frågar.',
            'Gör det du brukar: ta bort en kolumn eller en rad, flytta en kolumn, kör ett verktyg. Notisen får knappen **Kom ihåg?** — tryck på den, så ligger det i Minnet.',
            'Nästa fil som har kolumnen får den föreslagen under **Ur Minnet** i Städa-panelen, förkryssad. Verktyg du bett det minnas körs så fort en fil med kolumnen öppnas, med en notis som säger vad som gjordes och ett **Ångra**.'
          ],
          notes: [
            '**Minnet** i redigeringsfältet öppnar panelen: reglerna i grupper (rader, kolumner, plats, verktyg, snabbval, namn), **Kör nu i filen** för att köra en regel utan att spara den, och **Glöm** för att ta bort en.',
            'Ett filter eller en sortering du använder varje gång sparas som **snabbval** med **Spara … i Minnet…** längst ned i respektive panel, och slås på i nästa fil med samma kolumner.',
            'Heter kolumnen något annat i nästa fil? Under **Saknas i filen** frågar panelen *Heter den något annat här?* — ett klick per ny namnvariant, sedan känns den igen överallt.',
            'Flera minnen går att ha, ett per leverantör av filer: **Nytt…** överst i panelen. Varje minne tar ett **fingeravtryck** av kolumnnamnen, så att det bara föreslår sig i filer som liknar den det lärde sig i.',
            '**Spara till fil** och **Läs in fil…** flyttar ett minne till en annan dator. Avstängt minne föreslår inget och lär sig inget, men reglerna finns kvar.'
          ]
        },
        {
          id: 'profiler', t: 'Profiler', img: 'profiler.png',
          cap: 'Profildialogen visar stegen du gjort i den här filen.',
          lead: 'Samma exportfil kommer varje månad, och samma tio handgrepp behöver göras om. En profil är listan över de handgreppen, i ordning.',
          steps: [
            '**Profiler…** i app-raden.',
            'Dialogen visar vad du gjort i den här filen. **Spara som profil** med ett namn.',
            'Öppna nästa månads fil och tryck **Kör** på profilen.'
          ],
          notes: [
            'Kolumner matchas på **namn**, eftersom ett kolumn-id inte betyder något i en annan fil. Hittar ett steg inte sin kolumn säger det ifrån.',
            'Bara det som går att upprepa kommer med. En handredigerad cell eller en borttagen rad pekar på just den filens rader och står gråmarkerad med sitt skäl.',
            'Efter körningen står det steg för steg vad som hände. `Ctrl+Z` backar ett steg i taget.',
            '**Spara till fil** om profilen ska följa med någon annanstans.',
            'Skillnaden mot Minnet: en profil är en **sekvens** du kör med ett knapptryck, Minnet är **enskilda regler** som föreslår sig själva när de passar.'
          ]
        },
        {
          id: 'flikarna', t: 'Flikarna finns kvar',
          lead: 'Filerna du har öppna sparas i din egen webbläsare — med sortering, filter, dubblettvy och markering — och kommer tillbaka nästa gång du öppnar sidan. En stängd flik glöms direkt.',
          notes: [
            '**Ångra-historiken följer inte med.** Verktyget säger till om det när flikarna kommer tillbaka.',
            '**Glöm sparade filer** i kommandopaletten tömmer det sparade men låter flikarna stå kvar.'
          ]
        },
        {
          id: 'borja-om', t: 'Börja om', img: 'borja-om.png', imgWidth: 520,
          cap: 'Dialogen räknar upp vad som finns sparat innan något rensas.',
          lead: 'När du är klar: klicka **● Allt lokalt** i statusraden.',
          steps: [
            'Dialogen räknar upp vad som finns — öppna filer med radantal, ett påbörjat arbete i verkstaden, och hur många byte webbläsaren sparat.',
            'Filer med ändringar som inte exporterats listas särskilt.',
            'Klicka **Rensa allt.** Sidan laddas om.'
          ],
          warn: 'Det här är en av få åtgärder som **inte** går att ångra.'
        }
      ]
    },
    {
      id: 'genvagar', t: 'Genvägar och inställningar', sub: 'Paletten, tangentbordet och utseendet',
      sections: [
        {
          id: 'palett', t: 'Kommandopaletten', img: 'palett.png', imgWidth: 520,
          cap: 'Ctrl+K öppnar paletten.',
          lead: '`Ctrl+K` öppnar paletten. Den är vägen för den som vet *vad* hen vill göra men inte var knappen sitter.',
          notes: [
            'Sökningen är bokstavlig och accentokänslig, och hittar även på engelska: `undo`, `join`, `makro`.',
            'Kolumnkommandona gäller den kolumn markören står i och står med kolumnens namn utskrivet.',
            'Härifrån nås också det som inte har någon knapp: *Klistra in som ny fil*, *Glöm sparade filer*, och flerfilsjobben när du bara har en fil öppen.'
          ]
        },
        {
          id: 'tangentbord', t: 'Tangentbord',
          kbd: [
            ['Ctrl+K', 'Kommandopaletten'],
            ['Ctrl+F', 'Sök'],
            ['Ctrl+S', 'Exportera'],
            ['Ctrl+Z · Ctrl+Y', 'Ångra · Gör om'],
            ['Enter · F2 · dubbelklick', 'Redigera cellen'],
            ['Skift + piltangenter', 'Utöka markeringen'],
            ['Ctrl+D', 'Fyll nedåt'],
            ['Delete', 'Töm markeringen'],
            ['Ctrl+C · Ctrl+V', 'Kopiera · Klistra in (TSV, som Excel)'],
            ['Ctrl+X', 'Klipp ut'],
            ['Ctrl+A', 'Markera allt'],
            ['Ctrl+Skift+V', 'Klistra in som en ny fil'],
            ['F2 i rubriken', 'Byt namn på kolumnen'],
            ['Menytangenten', 'Öppnar menyn vid markeringen']
          ]
        },
        {
          id: 'installningar', t: 'Språk och tema', img: 'installningar.png', imgWidth: 520,
          cap: 'Inställningsdialogen, från kugghjulet längst till höger i app-raden.',
          lead: 'Längst till höger i app-raden: språkvalet `SV | EN` och kugghjulet, som öppnar inställningarna. `Ctrl+,` gör detsamma. Valen slår igenom direkt och sparas.',
          notes: [
            '**Tema** kan följa systemet, eller låsas till ljust eller mörkt.',
            '**Täthet** styr radhöjden i tabellen: kompakt visar fler rader på skärmen.',
            '**Minnet** på eller av. Se Minnet.',
            '**Märken i rubrikerna** på eller av: de små märkena för upprepningar och lika kolumner.',
            '**Språk** byter bara etiketterna. Sorteringen är fortfarande svensk, tal skrivs fortfarande `1 240,50` och datumverktyget läser fortfarande `augusti` — annars hade samma fil sorterad på två språk gett två ordningar.',
            '**Lagring** säger om sparningen fungerar, och har *Glöm sparade filer* och *Börja om…*. Under **Om** står versionen.'
          ]
        }
      ]
    }
  ]
};
