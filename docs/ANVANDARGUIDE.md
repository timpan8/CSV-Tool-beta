# Användarguide

Hur du använder CSV-verkstan, ett verktyg i taget. Varje avsnitt säger vad verktyget gör, hur du kör det och vad som är värt att veta — inget mer.

[← Tillbaka till README](../README.md) · [In English](USER-GUIDE.md)

## Innehåll

| Område | Avsnitt |
| --- | --- |
| **[1. Kom igång](#kom-igång)** | [Så ser skärmen ut](#så-ser-skärmen-ut) · [Smala fönster](#smala-fönster) |
| **[2. Öppna och exportera](#öppna-och-exportera)** | [Öppna en fil](#öppna-en-fil) · [Exportera](#exportera) · [Klistra in som en ny fil](#klistra-in-som-en-ny-fil) · [Byt namn på en fil](#byt-namn-på-en-fil) |
| **[3. Tabellen](#tabellen)** | [Kolumnmenyn](#kolumnmenyn) · [Sortera](#sortera) · [Färg](#färg) · [Filter](#filter) · [Dubbletter](#dubbletter) · [Sök](#sök) · [Ångra och gör om](#ångra-och-gör-om) |
| **[4. Städa och skriva om](#städa-och-skriva-om)** | [Verktyg för kolumnen](#verktyg-för-kolumnen) · [Städa](#städa) · [Datum](#datum) · [Tal](#tal) · [Telefon](#telefon) · [E-post till namn](#e-post-till-namn) · [Dela en kolumn](#dela-en-kolumn) · [Dela till rader](#dela-till-rader) · [Bygg kolumn ur mall](#bygg-kolumn-ur-mall) · [Slå ihop kolumner](#slå-ihop-kolumner) · [Räkna](#räkna) · [Sök och ersätt](#sök-och-ersätt) |
| **[5. Sammanfatta och analysera](#sammanfatta-och-analysera)** | [Gruppera och summera](#gruppera-och-summera) · [Kolumnöversikt](#kolumnöversikt) |
| **[6. Flera filer](#flera-filer)** | [Jobbkorten](#jobbkorten) · [Hämta kolumner](#hämta-kolumner) · [Vad som hämtas](#vad-som-hämtas) · [Resultatet av hämtningen](#resultatet-av-hämtningen) · [Förhandsgranska](#förhandsgranska) · [Beta av resten](#beta-av-resten) · [Lägg ihop rader](#lägg-ihop-rader) · [Listan och kartan](#listan-och-kartan) · [En mall bestämmer formen](#en-mall-bestämmer-formen) · [Jämför](#jämför) · [Uppdatera ur fil](#uppdatera-ur-fil) |
| **[7. Spara arbetet](#spara-arbetet)** | [Minnet](#minnet) · [Profiler](#profiler) · [Flikarna finns kvar](#flikarna-finns-kvar) · [Börja om](#börja-om) |
| **[8. Genvägar och inställningar](#genvägar-och-inställningar)** | [Kommandopaletten](#kommandopaletten) · [Tangentbord](#tangentbord) · [Språk och tema](#språk-och-tema) |

> Guiden finns också som **[sida](https://timpan8.github.io/CSV-Tool/guide/)** — sidomeny, sökruta, svensk/engelsk växlare och skärmbilder som förstoras vid klick. Efter en klon går `docs/guide.html` att öppna direkt från disk.

> **Nybörjare?** Läs [Kom igång](#kom-igång) och [Så ser skärmen ut](#så-ser-skärmen-ut), sedan det avsnitt som svarar på din uppgift. Guiden är gjord för att slås upp, inte läsas rakt igenom.

---

## Kom igång

![Tomma läget med knapparna för att öppna en fil eller ett exempel](bilder/sv/tomt-lage.png)

Släpp en fil var som helst i fönstret, eller klicka **Välj fil…**. Vill du bara prova finns **Öppna exempelfil** — sexton rader stökig svensk data där varje verktyg har något att bita i — och **Öppna två filer att slå ihop**, som öppnar ett kund- och ett orderregister som hör ihop.

Två saker är värda att veta innan du börjar:

- **Inget lämnar datorn.** Filen öppnas i webbläsaren och stannar där. Sidan får inte ens göra ett nätverksanrop.
- **Inget ändras utan att du ser resultatet först.** Varje verktyg visar siffror och exempel innan det körs, och `Ctrl+Z` tar tillbaka.

### Så ser skärmen ut

![Hela fönstret med exempelfilen öppen](bilder/sv/oversikt-app.png)

1. **App-raden** överst bär filens ärenden: öppna, profiler, exportera. Längst till höger ligger språkvalet och kugghjulet.
2. **Flikraden** — en flik per öppen fil, med en kryssruta på varje. Kryssa i två flikar, så visas [jobbkorten](#jobbkorten) för det som går att göra med två filer.
3. **Redigeringsfältet** — ångra och gör om, sedan det som ändrar vyn (sortera, filter, dubbletter), sedan verktygen (verktyg för kolumnen, städa, minnet), och sist det som svarar på frågor om filen (sammanfatta, översikt).
4. **Tabellen** tar resten av fönstret. Varje rubrik har en **kolumnmeny** (`⋮`), och den är ingången till det mesta som rör en kolumn.
5. **Panelen** till höger finns bara när du öppnat något: ett verktyg, filtret, sorteringen. Stäng den, så har tabellen hela bredden igen.
6. **Statusraden** nederst: antal rader, sortering, snabbsumma för markeringen, och **● Allt lokalt**.

### Smala fönster

![Ett smalt fönster: tabellen tar hela bredden och verktyget ligger som en låda över den](bilder/sv/smalt-fonster.png)

Är fönstret smalare än 1100 pixlar — en halv skärm, eller en liten laptop — ligger panelen inte bredvid tabellen utan som en **låda** som skjuts in över den när du öppnar ett verktyg. Krysset, `Escape`, **Avbryt** eller **Tillämpa** stänger den, som vanligt.

App-raden och redigeringsfältet rullar i sidled när de inte får plats. Dra fönstret brett igen, så står panelen bredvid tabellen som förut.

---

## Öppna och exportera

### Öppna en fil

![Importdialogen med gissad teckenkodning och avgränsare](bilder/sv/import.png)

Öppnar CSV, TXT, TSV och Excel (`.xlsx`). Flera filer samtidigt blir flera flikar.

1. Släpp filen i fönstret, eller **Öppna** i app-raden.
2. Är filen rak och ren öppnas den direkt, och notisen säger vad som gissades: avgränsare och teckenkodning. **Ändra…** i notisen öppnar dialogen ändå. Har filen något att anmärka på — en tom rad, en trasig rad, tecken som inte ser rätt ut — visas dialogen först, med gissningen och en förhandsvisning.
3. Ändra om den gissat fel, och **Öppna filen**.

- Har filen svenska tecken säger dialogen rakt ut om de ser rätt ut. Gör de inte det, prova en annan teckenkodning.
- Trasiga rader, dubbletta rubriker och Excels `sep=;`-rad rapporteras i stället för att försvinna tyst.
- En Excel-arbetsbok med flera blad låter dig välja blad. Datum blir `ÅÅÅÅ-MM-DD` och tal får det decimaltecken du väljer.

### Exportera

![Exportdialogen med format och radval](bilder/sv/export.png)

1. **Exportera** i app-raden, eller `Ctrl+S`.
2. Välj format: **Excel-fil (.xlsx)**, **CSV, Excel-vänlig**, **CSV, komma + UTF-8** eller **CSV, eget**.
3. Välj om **alla rader** eller bara de som visas ska med, och om dolda kolumner ska följa med.
4. **Exportera**.

- Excel är förvalt: det är det enda formatet som både behåller `01234` som `01234` och skriver talkolumner som riktiga tal, så att `SUMMA` fungerar.
- Väljer du **CSV, eget** får du styra avgränsare, teckenkodning, BOM och radslut var för sig.

### Klistra in som en ny fil

Har du kopierat en hel tabell någon annanstans ifrån öppnar `Ctrl+Skift+V` den som en egen flik i stället för att skriva in den i tabellen du står i.

- `Ctrl+C` kopierar markeringen som TSV, alltså det Excel förstår. `Ctrl+V` klistrar in TSV eller CSV.
- Är det inklistrade större än markeringen frågar verktyget om det ska lägga till plats, klippa av, eller öppna som en egen fil. Det klipper aldrig av i tysthet.
- Inklistringarna heter `Inklistrat 1`, `Inklistrat 2` och så vidare, så två inklistrade flikar går att skilja åt.

### Byt namn på en fil

![Flikraden med namnfältet öppet](bilder/sv/flik-byt-namn.png)

Namnet på fliken är filens namn: exporten föreslår det, och Excel-bladet heter så.

1. Dubbelklicka på flikens namn, skriv det nya och tryck `Enter`. `Escape` ångrar.
2. Eller högerklicka på fliken → **Byt namn…**, eller sök *byt namn på filen* i kommandopaletten.

- Krockar namnet med en annan öppen flik får det ett löpnummer, som `kunder (2).csv`.
- Namnet är utseende, inte data: det hamnar inte i ångra-historiken, men det sparas till nästa gång.

---

## Tabellen

### Kolumnmenyn

![Kolumnmenyn med sortering, filter, verktyg och Mer](bilder/sv/kolumnmeny.png)

Klicka `⋮` i en rubrik, eller högerklicka på den. Menyn är kort med flit: det du gör ofta står direkt, resten ligger under **Mer**.

| Post | Gör |
| --- | --- |
| **Sortera A→Ö · Ö→A** | Sorterar på kolumnen. Riktningen står i ord som passar typen: *minst först*, *äldst först*. |
| **Filtrera på kolumnen…** | Öppnar filterpanelen med en regel på kolumnen färdig att fylla i. |
| **Verktyg för kolumnen…** | Öppnar [verktygspanelen](#verktyg-för-kolumnen) för kolumnen. |
| **Byt namn…** · **Dölj kolumnen** · **Ta bort kolumnen** | Som de låter. `F2` i rubriken byter namn. |
| **Mer ›** | Lägg till som sorteringsnivå, Gruppera på kolumnen, Visa rader som inte går att tolka, Visa dolda kolumner, Duplicera, Infoga tom kolumn, Lägg till kolumn med löpnummer, Flytta, Anpassa bredden, Kolumnfärg, Färga alla celler. |

- **Dolda kolumner**: så fort något är dolt dyker knappen **Dolda kolumner (N)** upp i redigeringsfältet, med en rad per kolumn och **Visa alla**. Samma sak finns under **Mer → Visa dolda kolumner (N)** i kolumnmenyn, och i [Kolumnöversikten](#kolumnöversikt) visar ett klick på en dold kolumn den igen.
- Högerklick på en **cell** ger cellmenyn: färg, filtrera på just det värdet, verktygen för kolumnen, och **Raden** med infoga, dubblera och ta bort.
- Markerar du flera kolumner (skift-klick på rubrikerna) gäller cellmenyn alla: **Slå ihop de N kolumnerna…** eller ta bort dem på en gång.

### Sortera

![Sorteringspanelen med två nivåer, varav en på färg](bilder/sv/sortera.png)

Flernivåsortering med svensk ordning: `Öberg` efter `Zetterlund`, och `Kund 2` före `Kund 10`. I första hand en kolumn, i andra hand en annan — och en nivå kan gå på cellernas färg i stället för deras värde.

1. Klicka på en kolumnrubrik. Skift-klicka i nästa rubrik för att lägga till en nivå till. Kolumnmenyn har samma sak som **Sortera A→Ö**, **Sortera Ö→A** och **Mer → Lägg till som sorteringsnivå**.
2. För fler val: **Sortera** i redigeringsfältet, eller ett klick på **Sorterat:**-chippet i statusraden. Panelen visar nivåerna i prioritetsordning, med riktningen i ord — *minst först*, *äldst först*, *A→Ö*.
3. Välj **Efter: Färg** på en nivå för att sortera på cellernas färg. Flytta nivåer med ↑ och ↓.

- Rader som är lika på nivå 1 ordnas efter nivå 2, och så vidare.
- Talkolumner sorteras numeriskt och datumkolumner som datum, oavsett hur de är skrivna. Tomma celler hamnar alltid sist, åt båda hållen; en nivå på färg lägger de ofärgade sist av samma skäl.
- Rättar du en cell efter att ha sorterat ligger raden kvar under markören. Statusraden erbjuder **Sortera om** när du är klar.
- En sortering du vill ha i nästa fil också sparas med **Spara sorteringen i Minnet…** längst ned i panelen. Se [Minnet](#minnet).

### Färg

![Tabellen med färgade celler och en färgad kolumnrubrik](bilder/sv/farg.png)

Sju färger att markera med: celler, rader eller en hel kolumn. Färgen är en markering för ögat — och något att sortera på.

1. Markera cellerna, högerklicka → **Färg** och välj en färg. **Ta bort färg** tar bort den.
2. Högerklicka på ett radnummer → **Färga raden** för hela raden.
3. Kolumnmenyn → **Mer → Kolumnfärg** ger rubriken en färg, som en etikett för att hitta kolumnen. **Färga alla celler** ligger bredvid.

- Cellfärgen är ett ångra-steg och följer med i Excel-exporten som en fyllning. En CSV har ingen plats för färg, och exportdialogen säger det.
- Färgerna finns kvar när du öppnar sidan nästa gång, och följer med när rader hämtas till en annan fil eller delas till rader.
- **Sortera** kan ordna raderna efter färg, och [Jämför](#jämför) färgar skillnaderna åt dig.

### Filter

![Filterpanelen med en regel på Ort](bilder/sv/filter.png)

Ett filter är en lista med regler. Varje regel går att stänga av utan att tas bort.

1. **Filter** i redigeringsfältet → **＋ Lägg till regel**. Snabbare: kolumnmenyn → **Filtrera på kolumnen…**, eller högerklick på en cell → **Filtrera på ”värdet”**.
2. Välj kolumn, operator och värde. Reglerna visas som chips ovanför tabellen.
3. Välj om **alla regler måste stämma** eller om **någon räcker**.
4. **Slå av filtret** i panelens fot, eller **Rensa filtret** i raden ovanför tabellen, visar alla rader igen. **Stäng** lämnar filtret som det är.

- Operatorerna följer kolumnens typ: storleksjämförelser och `mellan` finns bara på tal och datum.
- **Visa i stället de rader filtret döljer** vänder urvalet — det enklaste sättet att upptäcka att du sorterat bort fel saker.
- När urvalet stämmer gör **Gör urvalet permanent** det: behåll bara de som visas, eller ta bort dem. Båda går att ångra.
- En tom cell matchar bara `är tom`. Den är inte ”inte Malmö”, den är okänd.
- Ett filter du använder varje månad sparas med **Spara filtret i Minnet…** längst ned i panelen. Se [Minnet](#minnet).

### Dubbletter

![Dubblettpanelen med Namn och E-post som nyckel](bilder/sv/dubbletter.png)

Hittar rader som är lika i de kolumner du väljer — nästan alltid det du vill, eftersom två poster om samma person brukar skilja sig på ett löpnummer eller ett datum.

1. **Dubbletter** i redigeringsfältet. Panelen börjar med siffrorna: hur många grupper, och hur många rader en rensning skulle ta bort.
2. Under **Rader räknas som lika när de stämmer i** står kolumnerna som chips. Klicka bort det som får skilja sig — löpnumret, datumet — tills grupperna är de du menar.
3. **Visa** växlar mellan alla rader och bara dubbletterna, grupperade med en linje emellan. Dubblettvyn lever bara medan panelen är öppen: **Stäng**, krysset, `Escape` eller ett klick på **Dubbletter** igen visar filen som vanligt (nyckeln ligger kvar till nästa gång). Medan panelen är uppe står en rad ovanför tabellen med **Slå av dubblettvyn**; samma knapp finns i panelens fot.
4. Välj vilken rad som ska stanna och **Ta bort**.

- **Fler val** rymmer **Strunta i** VERSALER och extra blanksteg vid jämförelsen, och **Vid borttagning, behåll** den första eller den sista raden **i filens ordning**, inte i den du råkar titta på.
- Skiljer sig raderna utanför nyckeln säger panelen det, så att du inte kastar en rad som bar uppgifter den andra saknar. Klicka på ringen vid radnumret för den rad som ska stanna i varje grupp.
- **Lika kolumner** längre ned listar kolumner som till största del har samma värden som en annan — oftast samma fält två gånger. **Lägg intill** ställer dem bredvid varandra, och **Färga i tabellen** ger varje par en egen ton i rubrik och celler.
- Rubrikerna bär små märken av sig själva: `N× dubblett` på en kolumn som borde vara unik men har upprepningar, och `≈` på en kolumn som liknar en annan. Märket är en knapp. Vill du slippa dem finns **Märken i rubrikerna** i inställningarna.

### Sök

![Sökraden med träffräknare](bilder/sv/sok.png)

`Ctrl+F` söker accentokänsligt: `oberg` hittar `Öberg`. Träffarna markeras och räknas.

### Ångra och gör om

`Ctrl+Z` ångrar, `Ctrl+Y` gör om — på allt. Knapparna längst till vänster i redigeringsfältet gör detsamma, och siffran på **Ångra** säger hur många steg det finns att backa.

Ett verktyg som körts över flera kolumner backas som ett enda steg.

---

## Städa och skriva om

### Verktyg för kolumnen

![Verktygspanelen för en datumkolumn, med det som passar överst](bilder/sv/kolumnverktyg.png)

Verktygen som skriver om värden ligger samlade i en panel per kolumn, med det som passar kolumnens innehåll överst.

1. Kolumnmenyn → **Verktyg för kolumnen…**, eller **Verktyg** i redigeringsfältet för kolumnen du står i. Högerklick på en cell har samma post.
2. Överst står **Passar den här kolumnen**: det verktyg som läst innehållet och har något att säga — *14 av 16 går att läsa som datum, i 4 format*. Resten står i grupper: **Skriv om värdena** (Datum, Tal, Telefon), **Dela upp och slå ihop** (Dela kolumnen, Dela till rader, Slå ihop kolumner), **Nya kolumner ur den här** (E-post → namn, Bygg kolumn ur mall, Räkna) och **Byt ut** (Sök och ersätt).
3. Klicka ett kort, så öppnas verktyget i samma panel.

Alla verktygen fungerar likadant: de ritar förslaget i dina egna celler medan du ställer in, och ändrar ingenting förrän du klickar **Tillämpa**. `Bara ändrade` och `Bara problem` filtrerar fram just de raderna. `Ctrl+Z` tar tillbaka.

Datum, tal, telefon och sök & ersätt kör över **hela markeringen**: markera tolv månadskolumner med skift-klick på rubrikerna, högerklicka och kör en gång.

### Städa

![Städpanelen för kolumnen Status, med antal celler per åtgärd](bilder/sv/stada.png)

Det som brukar behöva göras med text innan den går att jämföra: blanksteg, skiftläge, tomma rader. **Städa** i redigeringsfältet.

1. Välj **Vad som städas**: hela filen, eller kolumnen du står i.
2. Varje kort säger hur många celler det skulle röra. Det som inte skulle ändra något står som *rent* och går inte att kryssa i.
3. Kryssa i det du vill ha gjort, läs **Så här blir det**, och **Städa**.

| Kort | Gör |
| --- | --- |
| Trimma blanksteg | Tar bort blanksteg först och sist |
| Slå ihop dubbla mellanslag | Flera mellanslag blir ett |
| Ta bort osynliga tecken | Nollbreddstecken, hårda mellanslag, uppdelade bokstäver |
| VERSALER · gemener · Stor Första Bokstav | Ändrar skiftläge — Anna-Lena och O'Brien klarar sig. Bara per kolumn. |
| Ta bort helt tomma rader · kolumner | Det som inte har något i sig alls |

- Rader och kolumner som ligger i [Minnet](#minnet) och finns i den här filen står under **Ur Minnet**, förkryssade.
- Hela städningen är ett ångra-steg.

### Datum

![Datumverktyget med formatinventeringen](bilder/sv/datum.png)

Skriver om blandade datumformat till ett enda.

1. Verktyg för kolumnen → **Datum**.
2. Panelen listar de format kolumnen faktiskt innehåller, med antal och exempel ur din fil.
3. Välj **Skriv om till**, t.ex. `ÅÅÅÅ-MM-DD`. Tabellen visar `före → efter` direkt.
4. **Tillämpa**.

- `03/04/2026` kan vara 3 april eller 4 mars. Verktyget letar först efter bevis i kolumnen och frågar bara när inget finns.
- Exceldatum som ligger kvar som serienummer (`45231`) tolkas bara om du kryssar i det.
- Kryssa i **Lägg resultatet i en ny kolumn** om du vill behålla både `2026-08-27 12:55` och `2026-08-27`.
- Rader som inte går att tolka kan lämnas som de är, skrivas `OGILTIGT` eller tömmas — du väljer.

### Tal

![Talverktyget med belopp som skalas av](bilder/sv/tal.png)

Gör text som ser ut som tal till riktiga tal.

1. Verktyg för kolumnen → **Tal**.
2. Välj **decimalkomma** eller **decimalpunkt**, och hur många decimaler.
3. **Tillämpa**.

- Skalar av `kr`, `%` och tusentalsavgränsare, och läser bokföringens `(1 240,50)` och `1240–` som negativa tal.
- Punktens tvetydighet hanteras som datumens: är `1.234` ett decimaltal eller ett tusental? Bevis först, fråga sedan.
- Kolumnen blir typad som tal, så sorteringen går den numeriska vägen och Excel-exporten skriver riktiga tal.

### Telefon

![Telefonverktyget som normaliserar nummer](bilder/sv/telefon.png)

Normaliserar telefonnummer så att de går att jämföra mellan filer.

1. Verktyg för kolumnen → **Telefon**.
2. Välj vilket land nummer utan landskod tillhör.
3. Välj `+46701234567` eller `0701234567`, och **Tillämpa**.

- Ingen snygg gruppering med mellanslag — riktnumrets längd varierar, och en gissning som blir fel ser rimlig ut.

### E-post till namn

![E-postverktyget som plockar ut förnamn och efternamn](bilder/sv/epost.png)

Plockar ut namn- och domändelar ur en adress, som **nya** kolumner bredvid.

1. Verktyg för kolumnen → **E-post → namn**.
2. Välj vad du vill ha under **Hämta**: förnamn, efternamn, båda som var sin kolumn, `Förnamn Efternamn`, domän, domän utan toppdomän eller toppdomän.
3. **Skapa kolumnen**.

- Funktionsadresser som `info@` blir inte personer.
- Å, ä och ö går inte att få tillbaka ur en adress. Panelen säger det rakt ut.

### Dela en kolumn

![Delningsverktyget med spökkolumner i tabellen](bilder/sv/dela.png)

Delar en kolumn i flera nya. De nya kolumnerna ritas som spökkolumner med streckad ram innan de skapas.

1. Verktyg för kolumnen → **Dela kolumnen**.
2. Välj var delningen sker: **vid varje**, **vid första**, **vid sista** förekomsten av ett tecken, eller **efter antal tecken**.
3. Välj tecken och antal nya kolumner, och klicka **Skapa 2 kolumner**.

- **Vid sista** mellanslaget håller ihop dubbelnamn: `Anna Karlsson` och `Carl-Johan Nilsson` delas lika.
- Det som inte får plats hamnar i sista kolumnen i stället för att försvinna. Panelen varnar när det händer.

**Efter ett mönster** är det femte sättet, och det är mallen baklänges. Skriv värdet som det ser ut och sätt klamrar runt det du vill plocka ut:

| Mönster | `last1 first1 <last1.first1@exempel.com>` blir |
| --- | --- |
| `{Namn} <{E-post}>` | Namn = `last1 first1` · E-post = `last1.first1@exempel.com` |

Texten mellan klamrarna är avgränsarna, och varje klammer blir en kolumn med sitt eget namn. Att den avslutande texten måste sitta i slutet är det som städar bort `<>` på köpet — inget reguljärt uttryck behövs.

- Ett värde som inte matchar mönstret ger tomma celler och räknas som ett problem. **Bara omatchade** filtrerar fram just dem, och källkolumnen står kvar orörd, så ingenting tappas.
- Avgränsare inuti söks från vänster, precis som **Vid första**.

### Dela till rader

Delar en kolumn på höjden i stället för på bredden: en rad per del. Adresser klistrade ur Outlook ligger som `a <x@y>; b <z@w>; c <q@r>` i en enda cell, och de är inte tre fält på en person — de är tre personer.

1. Verktyg för kolumnen → **Dela till rader**.
2. Välj vid vilket tecken, och klicka **Skapa ny flik med 48 rader**. Antalet står på knappen.

- Resultatet blir en **ny flik**. Originalfliken rörs inte, och övriga kolumners värden följer med ner på de nya raderna.
- Delningen går på **det du ser**: har du filtrerat är det de raderna som delas, och panelen säger det.
- En cell utan avgränsare ger en oförändrad rad. Ingen rad försvinner för att en cell var tom.
- Åt andra hållet finns **Gruppera och summera** med beräkningen *lista*, som radar upp gruppens värden på en rad. Den kapar vid 50 värden och skriver ut hur många fler det fanns, så en kapad lista aldrig ser ut som en fullständig.

Klistrar du in listan som en egen fil gissar importen på semikolon — rätt gissning för en CSV, fel för en adresslista där semikolonen skiljer *personer* och inte *fält*. Välj **Lodstreck** i importdialogen, så håller raden ihop. Det är den enda platsen valet går att göra: efteråt är den redan delad.

### Bygg kolumn ur mall

![Mallverktyget som bygger en ny kolumn](bilder/sv/slaihop-kolumner.png)

Bygger en ny kolumn ur en mall. Två saker i ett: mallen slår ihop kolumner, och den lägger en struktur runt varje värde.

- **Mallen du sist körde ligger kvar.** Fältet är förifyllt med den, och under det ligger **Senast använda** — de åtta senaste som klickbara knappar. Listan sparas i webbläsaren och överlever en omladdning; *Börja om* tömmer den. Nämner den senaste en kolumn den här filen saknar fylls den inte i, men den finns kvar som knapp.

1. Verktyg för kolumnen → **Bygg kolumn ur mall**.
2. Skriv mallen, t.ex. `{Förnamn} {Efternamn}` eller `('{Användarnamn}'),`. **Lägg till kolumn** sätter in ett namn åt dig.
3. **Skapa kolumnen**.

Allt som inte står inom klamrar kommer med som det står, så mallen bygger lika gärna en rad SQL, en PowerShell-array eller en JSON-lista som ett fullständigt namn.

- Kolumnnamn som inte finns rapporteras som ett fel i stället för att tyst bli tomma.
- **Städa bort luckor efter tomma värden** tar bort de dubbla mellanslag som annars uppstår när ett fält är tomt.

**Första och sista raden kan se annorlunda ut.** En SQL-lista behöver `('Anna'),` på varje rad utom den sista, som ska sakna kommatecknet. Kryssa i **Sista raden ska se annorlunda ut**, så fylls fältet med huvudmallen och du ändrar bara slutet. Rutan **Så blir det** visar första, mitten- och sista raden ur din egen fil, så undantaget syns utan att du behöver scrolla till botten.

Första och sista raden räknas i **den ordning du ser nu**. Det är samma ordning som kopieras med `Ctrl+C`, vilket är hela poängen: en fysisk tolkning hade satt kommatecknet på den sista kopierade raden.

**Kolumnen minns sin mall.** Med **Kom ihåg mallen för kolumnen** ikryssat får rubriken märket `mall`. Kolumnen räknas **aldrig** om av sig själv — men när källorna ändrats blir märket gult och statusraden erbjuder **Uppdatera**, precis som *Sortera om* gör för en sorterad lista. Uppdateringen är ett enda `Ctrl+Z`.

- Kolumnmenyn har **Uppdatera ur mallen**, **Ändra mallen…** och **Stäng av mallen** när kolumnen har en.
- **En avstängd mall kastas inte.** Märket bleknar till en streckad ram, statusraden tystnar, och kolumnen slutar följa sina källor — men mallen ligger kvar. **Slå på mallen igen** i kolumnmenyn tar tillbaka den, också i morgon och också efter en omladdning. `Ctrl+Z` hjälper bara den som märker misstaget direkt.
- Döper du om en källkolumn följer mallen med, i samma ångra-steg.
- Tar du bort en källkolumn säger märket ifrån i stället för att kolumnen fylls med halva värden. `Ctrl+Z` väcker den till liv igen.

### Slå ihop kolumner

Samma verktyg som mallen, men för det vanligaste fallet: två eller flera kolumner som ska bli en.

1. Markera kolumnerna med skift-klick på rubrikerna, i den ordning de ska sättas ihop.
2. Högerklicka → **Slå ihop de N kolumnerna…**, eller **Verktyg** i redigeringsfältet → kortet **Slå ihop kolumner**.
3. Mallen är förifylld med kolumnerna. Välj tecken emellan — mellanslag, komma, bindestreck, inget eller ett eget — och **Skapa kolumnen**.

- Källkolumnerna står kvar. Ta bort dem efteråt om du inte vill ha dem, eller dölj dem.
- Behöver resultatet se annorlunda ut för tomma fält eller på sista raden har verktyget samma val som [Bygg kolumn ur mall](#bygg-kolumn-ur-mall).

### Räkna

![Räkneverktyget med en formel](bilder/sv/rakna.png)

En ny kolumn ur en formel.

1. Verktyg för kolumnen → **Räkna**.
2. Skriv formeln, t.ex. `{Antal} * {Pris}`, `RUNDA({Belopp} * 1,25; 2)` eller `{Slut} - {Start}`.
3. Välj decimaler och decimaltecken, och **Skapa kolumnen**.

- Fyra räknesätt, parenteser och funktionerna `RUNDA`, `ABS`, `MIN`, `MAX`. Felet i formeln visas medan du skriver.
- Tal skrivs som i filen: `1 240,50` fungerar lika bra som `1240.5`.
- En datumkolumn räknas som antal dagar, så `{Slut} - {Start}` ger skillnaden i dagar.
- Tomma celler, text som inte är tal och division med noll ger **tomt, inte noll**. En lucka går att se; en felaktig nolla gör det inte.

### Sök och ersätt

![Sök och ersätt med bokstavlig sökning](bilder/sv/ersatt.png)

1. Verktyg för kolumnen → **Sök och ersätt**.
2. Skriv vad som ska sökas och vad det ska bli.
3. **Tillämpa**.

- Bokstavlig sökning är bokstavlig: `1.5` matchar inte `125`.
- Kryssa i **Reguljärt uttryck** för mönster. Felet visas medan du skriver.
- **Hela cellen** ersätter bara när hela värdet stämmer, inte en del av det.

---

## Sammanfatta och analysera

### Gruppera och summera

![Grupperingsdialogen med summa per ort](bilder/sv/gruppera.png)

*Summa Belopp per Ort*, *antal ordrar per kund*, *första och sista datum per projekt* — en rad per grupp.

1. **Sammanfatta…** i redigeringsfältet, eller kolumnmenyn → **Mer → Gruppera på kolumnen…** med kolumnen redan vald.
2. Välj kolumnerna att **gruppera på**.
3. Lägg till beräkningarna: antal rader, summa, snitt, minsta, största, antal ifyllda, antal unika, första, sista eller värdena uppradade.
4. Rutan **Så här blir det** visar resultatet medan du ställer in. **Skapa fliken**.

- Resultatet blir en **ny flik**. Originalet rörs inte.
- Grupperingen går på **det du ser**: har du filtrerat till 2024 är summan 2024 års summa.
- En summa utan läsbara tal blir **tom, inte noll**.
- Rader som saknar värde i grupperingskolumnerna räknas inte in i någon grupp — de rapporteras, och **Fler val** låter dig ta med dem som en egen grupp.

### Kolumnöversikt

![Kolumnöversikten med en rad per kolumn](bilder/sv/kolumnoversikt.png)

Svarar på frågan man ställer innan man börjar: *vad är det här för fil?*

1. **Översikt** i redigeringsfältet.
2. En rad per kolumn med typ, ifyllnad, unika värden och problem. Dolda kolumner står med, märkta som dolda, och går att visa igen härifrån.
3. Klicka ett förslag i högerkanten — då öppnas rätt verktyg på rätt kolumn.

---

## Flera filer

### Jobbkorten

![Jobbkorten ovanför tabellen när två flikar är ikryssade](bilder/sv/jobbkort.png)

Öppna filerna som var sin flik, och **kryssa i två av dem** i flikraden. Då visas fyra kort ovanför tabellen, ett per jobb:

| Kort | Gör |
| --- | --- |
| **Hämta kolumner** | Lägger till uppgifter från den ena filen i den andra, rad för rad, matchat på en nyckel. Som `LETARAD`, fast med facit synligt. |
| **Uppdatera ur fil** | Skriver in nya värden från den ena filen i de rader som redan finns i den andra, matchat på en nyckel. Bara det som skiljer sig ändras. |
| **Jämför** | Ställer kolumner mot varandra och säger vad som är lika, vad som skiljer sig och vad som saknas. |
| **Lägg ihop rader** | Lägger filerna på varandra till en lista, med eller utan en mall som bestämmer formen. |

- Korten följer med in i vyn, så att du ser vilket jobb du är i och kan byta utan att gå ur. **‹ Tillbaka till tabellen** stänger vyn; inställningarna ligger kvar.
- Med en enda fil öppen når du jobben via kommandopaletten: *Slå ihop med en annan fil…*, *Uppdatera ur en annan fil…*, *Jämför med en annan fil…*.
- Varje jobb slutar i samma val, **Resultatet**: **Ny fil** (förval — filerna rörs inte) eller **I filen** — knappen bär filens namn — där svaret skrivs in i den fil du utgick från som ett ångra-steg. Och innan du väljer finns alltid [Förhandsgranska](#förhandsgranska).

### Hämta kolumner

![Steg ett i Hämta kolumner: regeln, de tre siffrorna och hur raderna paras](bilder/sv/slaihop.png)

Tre steg, och du ser siffrorna ändras medan du ställer in. Steg ett svarar på **vilka rader som hör ihop**.

1. Överst står vilken fil som är **stommen** och vilken den **hämtar ur**. **⇄** byter håll.
2. **Regeln**: ett kolumnpar, `Namn = Name`. Verktyget har redan provat kolumnerna mot varandra och valt det par som ger flest träffar, och säger varför. Ändra fritt, eller **Lägg till ett par till** om samma person ska stämma på två sätt.
3. **Jämförs** säger hur värdena bedöms: vanlig (struntar i versaler och blanksteg), teckenexakt, utan å ä ö, bara siffror, e-post mot namn, eller namn mot förnamn + efternamn. **Tomma nycklar matchar aldrig.**
4. Läs de tre rutorna: hur många rader som **hittar sin rad**, hur många som **saknas** i den andra filen, och hur många som **finns bara** där. **Ta hand om dem ›** på en ruta öppnar [Beta av resten](#beta-av-resten) för just de raderna; kryssrutan **Ta med dem ändå, som egna rader sist** tar med den andra filens rester.
5. **Så här paras de** visar paren rad för rad, och **Titta i filerna** nederst visar de första raderna ur båda. Klicka en rubrik där för att använda kolumnen i regeln.
6. **Nästa: vad ska hämtas →**.

- Matchar en rad flera säger panelen det, och du väljer: ta den första, en rad per träff, eller lämna tom.
- **Andra par som provades** visar vad som annars hade kunnat vara nyckeln, med sitt antal träffar.

### Vad som hämtas

![Steg två: kolumnerna att hämta som chips, och ett filprov med de hämtade kolumnerna](bilder/sv/slaihop-steg2.png)

Steg två: **vilka kolumner** som ska följa med från den andra filen.

1. Kolumnerna står som chips, ikryssade som förval. Klicka för att välja bort eller lägga till. Nyckelkolumnen är låst — den följer alltid med när raderna ur båda filerna tas med.
2. **Vilka rader som kommer med**: bara stommens rader, eller alla rader ur båda filerna.
3. **Fler val** har ett **namnprefix** för de hämtade kolumnerna, bra när båda filerna har en kolumn med samma namn.
4. Filprovet till höger visar hur stommen ser ut med de valda kolumnerna. **Nästa: se resultatet →**.

### Resultatet av hämtningen

![Steg tre: resultatet rad för rad, och knapparna för att köra](bilder/sv/slaihop-resultat.png)

Steg tre visar **Så här blir resultatet** som en tabell — rader som hittade sin partner, med de hämtade kolumnerna ifyllda, och rader som inte gjorde det, med tomma celler.

1. Läs raden längst ned: *Resultatet får N rader.*
2. Välj **Resultatet**: **Ny fil** eller **I filen**.
3. **Hämta kolumnerna**.

- Resultatet får en **Träff**-kolumn: `träff`, `ingen träff`, `flera träffar` eller *bara i den andra filen*. Den gör de omatchade raderna filtrerbara efteråt.
- **← Tillbaka** går till förra steget med allt kvar. **Beta av resten…** öppnar verkstaden för raderna som blev över.

### Förhandsgranska

![Förhandsgranskningen: hela resultatet som tabell, utan att något sparas](bilder/sv/forhandsgranska.png)

**Förhandsgranska** finns i foten på alla tre jobben. Den visar **hela** resultatet som en tabell, inte bara de första raderna — och sparar ingenting, varken i en ny fil eller i den du utgick från.

- Rulla, läs, leta efter raden som ser fel ut. **‹ Tillbaka till inställningarna** tar dig tillbaka med allt kvar.
- Är det rätt: kör jobbet från inställningarna som vanligt.

### Beta av resten

![Verkstaden med restlistor och arbetsbänk](bilder/sv/verkstad.png)

För raderna som blev över. En hämtning slutar aldrig på hundra procent.

1. **Ta hand om dem ›** på en av rutorna i steg ett, eller **Beta av resten…** i steg tre. Kommer du tillbaka senare finns **Fortsätt** i statusraden och `⟡` på fliken.
2. Tre siffror överst: hur många som fortfarande hittar sin partner, hur många som är **kvar att titta på**, och hur många som matchar flera rader och behöver ett val.
3. De omatchade raderna ligger som två listor. Klicka en rad i varje och jämför dem fält för fält på **arbetsbänken**, och **Para ihop**.
4. **Prova en annan kolumn eller liknande rader** fäller ut ett nytt försök: en annan kolumn i varje fil, eller luddig likhet, och **Kör runda**. Det som då hittar sin partner försvinner ur listorna.
5. **Skriv av allt som är kvar** när resten inte ska med. **Slå ihop** skriver resultatet.

- **Luddig likhet** finns bara här, aldrig över hela filen. Poängen visas som två tal — stavning och ordning — så att den säger *varför*.
- Restlistan skiljer på en rad utan partner, en rad vars nyckel är tom, och en rad som matchar flera och behöver ett val. Raderna som blev över är också märkta i tabellen, så du ser dem där.
- Arbetet överlever att du stänger vyn och att du laddar om sidan. **Exportera restlistorna** ger en CSV per fil att skicka vidare. **Kasta arbetet** börjar om.

### Lägg ihop rader

![Lägg ihop rader, steg för steg: huvudfilens kolumner till vänster och den andra filens brickor till höger](bilder/sv/kombinera.png)

Lägger filer **på varandra**. Tolv månadsfiler, tre säljares kundlistor — samma sorts data, men rubrikerna heter olika.

1. Till vänster står **Filer att stapla** — kryssa i dem som ska med — och **Rader att ta med**: alla, eller bara de som visas nu.
2. Vyn **Steg för steg** är förvalet. Den tar en fil i taget mot **huvudfilen**: huvudfilens kolumner står som rader, och den andra filens kolumner som brickor att dra till rätt rad. Lika namn och lika innehåll är redan parade; **Automatcha** parar resten.
3. Under står **Så ser filerna ut**: de första raderna ur varje fil, med ✓ på de kolumner som är kopplade.
4. **Nästa: det som blev över ›** när det finns fler filer. När allt är beslutat: **Lägg ihop raderna**.

- Rubriker ljuger: `Kontakt` kan vara ett namn i den ena filen och en adress i den andra. Därför står ett av kolumnens värden under varje namn.
- En kolumn som bara finns i vissa filer behöver ett **beslut**: **Ta med** (tom där den saknas) eller **Hoppa över**. **Ta med alla** och **Hoppa över alla** tar dem på en gång.
- **Kolumn med källfilens namn** följer med som förval, eftersom radnumret börjar om för varje fil.
- Resultatet blir en **ny flik** om du inte väljer **I filen**.

### Listan och kartan

![Listvyn i Lägg ihop rader: en rad per målkolumn, grupperade efter vad som behöver ett beslut](bilder/sv/kombinera-lista.png)

**Visning** växlar mellan tre sätt att se samma koppling. Välj det som passar hur du tänker.

- **Lista**: en rad per målkolumn, grupperad i **Behöver ett beslut**, **Beslutade** och **Finns i alla filer**. Klicka på namnet för att öppna raden och välja källkolumn per fil, ett **standardvärde** för de filer som inte ger något, eller **Samma spalt som…** om två målkolumner betyder samma sak.
- **Karta**: brickor per fil som du drar till rätt rad. Bra när du vill se allt på en gång.
- **Steg för steg**: en fil i taget mot huvudfilen, som i [Lägg ihop rader](#lägg-ihop-rader).

Ett standardvärde fyller bara de filer där kolumnen **saknas** — en cell som finns men är tom rörs aldrig.

### En mall bestämmer formen

Samma jobb, men formen kommer ur en **mallfil**: ett dokument med bara rubriker, som bestämmer vilka kolumner resultatet har, vad de heter och i vilken ordning de kommer.

1. Under **Resultatets form**, välj **En mall**.
2. **Öppna mallfil…**, eller prova med **Exempelmall**. Mallen öppnas som en egen flik och står som **Målform**.
3. Peka ut var varje målkolumn ska hämta sitt värde, och **Lägg ihop raderna**.

- Exempelrader i mallen följer aldrig med, men visas som ledtråd.
- Kolumner som finns i filerna men inte i mallen kastas inte i tysthet — de frågas om.

### Jämför

![Jämförelsevyn med två kolumnpar, inställningarna och skillnaderna](bilder/sv/jamfor.png)

Ställer en kolumn mot en annan — i två filer, eller i samma fil — och säger per rad vad som är lika, vad som skiljer sig och vad som saknas. Svaret skrivs som färg i cellerna, som en resultatkolumn, eller båda.

1. Överst står vilka filer som jämförs. Välj andra i rullgardinerna; samma fil två gånger jämför två kolumner i en fil.
2. **Kolumner som jämförs**: **＋ Lägg till par** och klicka en kolumn i varje fil, eller **Automatcha** för att para kolumner med samma värden eller liknande namn. Varje par bedöms för sig, och har sitt eget sätt att jämföra: vanligt, teckenexakt, utan å ä ö eller bara siffror.
3. **Inställningar**: **Raderna möts** rad mot rad (rad 1 mot rad 1, i den ordning du ser raderna) eller *finns någonstans* (varje värde letas upp var som helst i den andra kolumnen); **Färga cellerna**; **Resultatkolumn** i vänsterfilen, i båda, eller ingen.
4. Räknarna på varje par — *lika*, *skiljer sig*, *saknas* — och listan **Skillnaderna** uppdateras medan du ställer in. **Jämför** skriver svaret.

- Rad mot rad går på det du ser: sortera båda flikarna på samma nyckel först, så möts rätt rader.
- Lika färgas grönt, skiljer sig rött och saknas orange. Lika är avstängt som förval — det är skillnaderna man letar efter.
- Resultatkolumnen innehåller `lika`, `skiljer sig`, `saknas` eller `båda tomma`, går att filtrera på, och sorterar från lika till saknas. I uppslagsläget står antalet träffar med.
- Med **Ny fil** skrivs färg och kolumn i en kopia; med **I filen** i flikarna själva, och `Ctrl+Z` där tar tillbaka båda. Notisen efter körningen har ett **Ångra** som backar allihop.
- **Klassisk** uppe till höger är den äldre vyn med rullgardiner och kryssrutor. Samma jämförelse, annan form.

### Uppdatera ur fil

![Uppdatera ur fil med nyckeln, kolumnerna som uppdateras och ändringarna](bilder/sv/uppdatera.png)

En lista du arbetar med, och en nyare fil med aktuella värden för en del av raderna. Verktyget skriver in de nya värdena i de rader som redan finns, matchat på en nyckel, och rör ingenting annat.

1. Överst står vilken fil som är **listan** och vilken den **uppdateras ur**. **⇄** byter håll.
2. **Rader hör ihop när de stämmer i**: nyckeln, till exempel `Användarnamn = Username`. Förslaget är det par som ger flest träffar. Räknarna säger hur många rader som hittar sin rad, hur många som saknas i uppdateringen (de rörs inte) och hur många som bara finns i uppdateringen.
3. **Kolumner som uppdateras**: `Slutdatum ← Slutdatum`. Kolumner med samma namn föreslås. Varje par visar hur många celler som ändras och hur många som redan är lika.
4. **Ändringarna** listar varje cell som skulle skrivas, med nyckeln, kolumnen, före och efter. **Uppdatera N celler** skriver dem.

- Ett tomt värde i uppdateringen tömmer inte cellen om du inte kryssar i det: tomt i en export betyder oftare okänt än raderat.
- De ändrade cellerna färgas gula, så att de går att hitta efteråt. Krysset går att slå av.
- Rader som bara finns i uppdateringen hoppas över som förval, eller läggs till sist i listan med nyckeln och de uppdaterade kolumnerna ifyllda.
- Matchar en rad flera rader i uppdateringen tas den första, och det står i räknarna.
- **Ny fil** skriver i en kopia; **I filen** skriver i listan själv, som ett enda `Ctrl+Z`.

---

## Spara arbetet

### Minnet

![Minnespanelen med en regel: ta bort kolumnen Postnr](bilder/sv/minnet.png)

Samma exportfil kommer varje vecka, och samma kolumn ska bort varje gång. Minnet är listan över sådant — och det lär sig bara när du säger till.

1. Slå på det under **Minnet** i inställningarna, eller första gången notisen frågar.
2. Gör det du brukar: ta bort en kolumn eller en rad, flytta en kolumn, kör ett verktyg. Notisen får knappen **Kom ihåg?** — tryck på den, så ligger det i Minnet.
3. Nästa fil som har kolumnen får den föreslagen under **Ur Minnet** i [Städa](#städa)-panelen, förkryssad. Verktyg du bett det minnas körs så fort en fil med kolumnen öppnas, med en notis som säger vad som gjordes och ett **Ångra**.

- **Minnet** i redigeringsfältet öppnar panelen: reglerna i grupper (rader, kolumner, plats, verktyg, snabbval, namn), **Kör nu i filen** för att köra en regel utan att spara den, och **Glöm** för att ta bort en.
- Ett filter eller en sortering du använder varje gång sparas som **snabbval** med **Spara … i Minnet…** längst ned i respektive panel, och slås på i nästa fil med samma kolumner.
- Heter kolumnen något annat i nästa fil? Under **Saknas i filen** frågar panelen *Heter den något annat här?* — ett klick per ny namnvariant, sedan känns den igen överallt.
- Ska kolumnen alltid *byta* namn, som **Users** till **Användare**? Byt namn på den i kolumnmenyn och tryck **Kom ihåg?** i notisen, eller lägg till regeln **Byt namn på kolumn** i panelen. Bytet sker automatiskt när en fil med det gamla namnet öppnas, eller står som förslag under Städa om du hellre vill det. *Samma kolumn, olika namn* ändrar däremot inget i filen: den lär bara Minnet att namnen hör ihop.
- Flera minnen går att ha, ett per leverantör av filer: **Nytt…** överst i panelen. Varje minne tar ett **fingeravtryck** av kolumnnamnen, så att det bara föreslår sig i filer som liknar den det lärde sig i.
- **Spara till fil** och **Läs in fil…** flyttar ett minne till en annan dator. Avstängt minne föreslår inget och lär sig inget, men reglerna finns kvar.

### Profiler

![Profildialogen med stegen från den här filen](bilder/sv/profiler.png)

Samma exportfil kommer varje månad, och samma tio handgrepp behöver göras om. En profil är listan över de handgreppen, i ordning.

1. **Profiler…** i app-raden.
2. Dialogen visar vad du gjort i den här filen. **Spara som profil** med ett namn.
3. Öppna nästa månads fil och tryck **Kör** på profilen.

- Kolumner matchas på **namn**, eftersom ett kolumn-id inte betyder något i en annan fil. Hittar ett steg inte sin kolumn säger det ifrån.
- Bara det som går att upprepa kommer med. En handredigerad cell eller en borttagen rad pekar på just den filens rader och står gråmarkerad med sitt skäl.
- Efter körningen står det steg för steg vad som hände. `Ctrl+Z` backar ett steg i taget.
- **Spara till fil** om profilen ska följa med någon annanstans.
- Skillnaden mot Minnet: en profil är en **sekvens** du kör med ett knapptryck, Minnet är **enskilda regler** som föreslår sig själva när de passar.

### Flikarna finns kvar

Filerna du har öppna sparas i din egen webbläsare — med sortering, filter, dubblettvy och markering — och kommer tillbaka nästa gång du öppnar sidan. En stängd flik glöms direkt.

- **Ångra-historiken följer inte med.** Verktyget säger till om det när flikarna kommer tillbaka.
- **Glöm sparade filer** i kommandopaletten tömmer det sparade men låter flikarna stå kvar.

### Börja om

![Börja om-dialogen med vad som finns sparat](bilder/sv/borja-om.png)

När du är klar: klicka **● Allt lokalt** i statusraden.

1. Dialogen räknar upp vad som finns — öppna filer med radantal, ett påbörjat arbete i verkstaden, och hur många byte webbläsaren sparat.
2. Filer med ändringar som inte exporterats listas särskilt.
3. **Rensa allt.** Sidan laddas om.

Det här är en av få åtgärder som **inte** går att ångra.

---

## Genvägar och inställningar

### Kommandopaletten

![Kommandopaletten med sökfältet](bilder/sv/palett.png)

`Ctrl+K` öppnar paletten. Den är vägen för den som vet *vad* hen vill göra men inte var knappen sitter.

- Sökningen är bokstavlig och accentokänslig, och hittar även på engelska: `undo`, `join`, `makro`.
- Kolumnkommandona gäller den kolumn markören står i och står med kolumnens namn utskrivet.
- Härifrån nås också det som inte har någon knapp: *Klistra in som ny fil*, *Glöm sparade filer*, och flerfilsjobben när du bara har en fil öppen.

### Tangentbord

| Genväg | Gör |
| --- | --- |
| `Ctrl+K` | Kommandopaletten |
| `Ctrl+F` | Sök |
| `Ctrl+S` | Exportera |
| `Ctrl+Z` · `Ctrl+Y` | Ångra · Gör om |
| `Enter` · `F2` · dubbelklick | Redigera cellen |
| `Skift`+piltangenter | Utöka markeringen |
| `Ctrl+D` | Fyll nedåt |
| `Delete` | Töm markeringen |
| `Ctrl+C` · `Ctrl+V` | Kopiera · Klistra in (TSV, som Excel) |
| `Ctrl+X` | Klipp ut |
| `Ctrl+A` | Markera allt |
| `Ctrl+Skift+V` | Klistra in som en ny fil |
| `F2` i rubriken | Byt namn på kolumnen |
| Menytangenten | Öppnar menyn vid markeringen |

### Språk och tema

![Inställningsdialogen](bilder/sv/installningar.png)

Längst till höger i app-raden: språkvalet `SV | EN` och kugghjulet, som öppnar inställningarna. `Ctrl+,` gör detsamma. Valen slår igenom direkt och sparas.

- **Tema** kan följa systemet, eller låsas till ljust eller mörkt.
- **Täthet** styr radhöjden i tabellen: kompakt visar fler rader på skärmen.
- **Minnet** på eller av. Se [Minnet](#minnet).
- **Märken i rubrikerna** på eller av: de små märkena för upprepningar och lika kolumner.
- **Språk** byter bara etiketterna. Sorteringen är fortfarande svensk, tal skrivs fortfarande `1 240,50` och datumverktyget läser fortfarande `augusti` — annars hade samma fil sorterad på två språk gett två ordningar.
- **Lagring** säger om sparningen fungerar, och har *Glöm sparade filer* och *Börja om…*. Under **Om** står versionen.
