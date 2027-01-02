# Ändringslogg

Formatet följer [Keep a Changelog](https://keepachangelog.com/sv/1.1.0/). Versionerna följer
[semantisk versionering](https://semver.org/lang/sv/): `0.2.0-beta.N` i det här repot, `0.2.0` när
samma kod gått till [CSV-Tool](https://github.com/timpan8/CSV-Tool).

## [Ej släppt]

### Tillagt
- **Uppdatera ur fil**: ett fjärde jobbkort. En lista du arbetar med får de nya värdena ur en annan fil,
  matchat på en nyckel; bara de celler som skiljer sig skrivs, de visas med före och efter innan något
  händer, och allt backas med ett `Ctrl+Z`. Tomma värden i uppdateringen tömmer inget om du inte ber om
  det, ändrade celler färgas gula, och rader som bara finns i uppdateringen kan läggas till sist.

### Tillagt
- Knappen *Dolda kolumner (N)* i redigeringsfältet syns bara när något är dolt och öppnar en meny med en rad per dold kolumn och *Visa alla*. I Översikten visar ett klick på en dold kolumn den igen.
- *Slå av filtret* i filterpanelens fot och *Slå av dubblettvyn* i dubblettpanelens fot och i en ny rad ovanför tabellen, så att man slipper leta i inställningarna. Dubblettpanelens fot säger *Stäng* i stället för *Avbryt*, och dubblettvyn släcks när panelen stängs (Stäng, krysset, Escape, Dubbletter-knappen igen eller ett annat verktyg) så att filen visas som vanligt; nyckeln ligger kvar i panelen.
- Knappen *Översikt* i verktygsfältet och raden "Visa dolda kolumner (N)" under Mer i kolumnmenyn, så att dolda kolumner går att hitta igen.
- Knappen *Förhandsgranska* i Hämta kolumner, Jämför och Lägg ihop rader visar hela resultatet utan att något sparas; därifrån går det att köra direkt.
- Jämför har en ny vy (val Ny vy / Klassisk överst, sparas): paren som kort med blå och orange bricka, jämförelsesätt och räknare på raden; de oparade kolumnerna som brickor man parar med ett klick i varje fil eller med Automatcha; Rad mot rad / Finns någonstans och svaret (Färga cellerna, Resultatkolumn) som knappar.
- Minnet: en ny namnvariant kör de automatiska reglerna i de öppna filerna om de nu känner igen kolumnen, och radregler har "Visa raderna" som filtrerar filen till träffarna.
- Minnet: regeln *Byt namn på kolumn* döper om en kolumn i varje fil den dyker upp i, till exempel Users → Användare, automatiskt när filen öppnas eller som förslag under Städa. Notisen efter ett namnbyte har *Kom ihåg?*. Det gamla och det nya namnet räknas som samma kolumn i resten av Minnet.
- Flerfilsvyerna staplas på smal skärm (under 900 px) i stället för att klippas.

### Ändrat
- Pivoten vilar: ingen ingång i kommandopaletten längre, koden ligger kvar. Kolumnlistan (ColumnPanel) är borttagen.
- Användarguiden (svenska och engelska, markdown och guidesidan) och skärmbilderna i docs/bilder beskriver det nya skalet: kolumnmenyn, verktygspanelen, Städa, jobbkorten, Hämta kolumner i tre steg, Förhandsgranska, Lägg ihop rader i tre vyer och Minnet. Avsnitten om Pivot och Kolumninspektören är borta.
- Resultat-valet i foten (Ny fil / I filen) är två tydliga alternativ med en förklarande rad.
- Nya Jämför-vyn: kolumnerna i ett par kan bytas med ett klick, och inställningarna är tre tydliga rader med rullgardiner i en egen ruta.
- Nya Jämför-vyn lugnare: kolumnbrickorna syns bara när man lägger till ett par (en fil i taget), svarsvalen är en rad.
- Cellmenyn är kortare: Sortera och Gruppera togs bort (rubriken och Sammanfatta gör det), och flera markerade kolumner går via Verktyg-posten. Kolumnmenyns Mer saknar "Sortera på flera kolumner" (Sortera-knappen).
- Hämta kolumner och Jämför talar samma färgspråk som Lägg ihop rader: stommen/vänsterfilen i första färgen och källan/högerfilen i andra, på filvalen, kolumnparen, provtabellerna och parlistan. Titta i filerna visas även i steg 2. Knapparna heter Hämta kolumnerna och Lägg ihop raderna.
- Lägg ihop rader öppnas i Steg för steg; Lista och Karta väljer man själv. Efter sista filen kommer ett eget steg "Det som blev över" där kolumnerna som bara finns i de andra filerna får Ta med / Hoppa över (och alla på en gång); det obeslutade hoppas över vid Klart.
- Flikraden: ctrl-klick (cmd på Mac) och skift-klick på en flik väljer flera filer för jämförelse och sammanslagning; den aktiva fliken ser aktiv ut (vit, fet, accentlinje) och de valda har ram och kryss; tips i raden om hur man väljer, och "N filer valda".
- Typchippet i kolumnrubriken (Tx, 123, Dat…) öppnar en liten meny med typerna, med den nuvarande bockad, i stället för att bläddra till nästa typ vid varje klick.
- Steg för steg: val Filens ordning / Parade först / Bara parade för huvudfilens kolumner, och knappen "Hoppa över de N oparade" som hoppar över alla oparade på en gång (och tar med dem igen).
- Kartan i Lägg ihop rader: klick på en tom ruta fäller ut filens kolumner under raden (lediga först, sedan de som redan sitter på en annan rad, med provvärde) så att man kan klicka eller dra in rätt kolumn. Medan plockaren är öppen visar vyn nertill de två filernas rader sida vid sida, som i Steg för steg; klick på en rubrik i filen lägger kolumnen på raden.
- Steg för steg: knappen Automatcha parar det som är kvar mot lediga rader i huvudfilen, på gemensamma värden först och liknande namn sedan, och säger vad den parade.
- Steg för steg: ✓ på en bricka tar med den som egen kolumn; Klart tar med huvudfilens kolumner, lämnar det oparade utanför och visar kartan med bara det valda (Visa dem visar resten).
- Steg för steg: vänstersidan är huvudfilens kolumner i varje steg; det som inte hör till huvudfilen samlas och beslutas i kartan efteråt (knappen säger hur många).
- Steg för steg: ✕ hoppar över en rad eller bricka direkt (och Ta med igen), och rutan nertill visar huvudfilens och nästa fils första rader sida vid sida; rubrikerna där går att klicka för att välja och para.
- Lägg ihop rader: visning Steg för steg — huvudfilens kolumner till vänster, nästa fil som brickor till höger, para genom att dra eller klicka bricka och rad, Nästa fil tills alla är parade och sedan kartan. Kartan skrollar, brickorna har grepp och går att para med klick.
- Lägg ihop rader: ny visning Karta bredvid Lista — kolumnerna som brickor per fil som dras till raden de hör hemma på (byter plats om rutan är upptagen). Fyll mall är inte längre ett eget jobbkort: mallen väljs under Resultatets form inne i Lägg ihop rader.
- Lägg ihop rader: kopplingslistan är grupperad (Behöver ett beslut / Beslutade / Finns i alla filer) och visar bara kolumnnamnen per fil; väljarna, standardvärdet och Samma spalt som… kommer fram när man klickar på raden.
- Minnet: sorteringar och filter kan sparas som snabbval från Sortera- och Filter-panelen när Minnet är på, slås på och av med ett klick och tas bort i Minnet.
- Verktyg-knapp i verktygsfältet öppnar kolumnverktygen för kolumnen man står i. Skift-klick på rubrikerna markerar flera kolumner, och panelen visar då valen för dem tillsammans: slå ihop, dölj, ta bort, datum/tal/telefon/ersätt i alla.
- Prototyp av ett nytt skal (riktning B, *Filer och flöden*). Filerna är kort i en lista till
  vänster i stället för flikar; kryssa två och knapparna *Slå ihop*, *Jämför* och *Lägg på varandra*
  dyker upp under dem. Tabellen får hela ytan, kolumnlista och inspektör är borta och ett verktyg
  öppnas som panel till höger bara när det används. Raden överst har *Städa* och *Ordna* som menyer
  i stället för två verktygsfält. En fil öppnas utan dialog när avgränsare och teckenkodning är
  säkra; notisen säger vad som gissades och *Ändra…* öppnar dialogen i efterhand. *Slå ihop* går i
  tre steg med siffrorna överst: vilka rader hör ihop, vad ska hämtas, resultat.
- Prototypen, steg två: verktygen och vyerna. *Verktyg* i raden överst öppnar ett ställe där allt
  står med en rad om vad det gör, med en sökruta överst. *Städa* är ett kort med kryssrutor och
  antalet celler som skulle ändras, för hela filen eller en kolumn. Kolumnrubrikens meny är sju
  rader i stället för tjugo, resten under *Mer*. *Slå ihop* och *Jämför* har en mening överst
  (*03-ad-export får uppgifter ur 06-hr-personal*) i stället för två rader filknappar, och det
  ovanliga ligger infällt under *Fler val*. *Dubbletter* visar siffrorna först och nyckeln som chips.
  Filkorten visar *sorterad*, *filter på* och *ändrad*.
- Prototypen, steg tre: *Beta av resten* (förut *Matchningsverkstaden*) har samma tre rutor med
  siffror som *Slå ihop*, och nytt försök på en annan kolumn ligger infällt. I *Kombinera* ligger
  mallen infälld tills man vill ha en, och i *Gruppera och summera* ligger strunta-i, decimaler och
  talformat under *Fler val*.
- Prototypen: med två filer ikryssade visas fyra kort överst i arbetsytan — *Hämta kolumner*,
  *Jämför*, *Lägg ihop rader* och *Fyll mall* — med en liten bild av vad som händer med tabellerna
  och en rad om när man väljer dem. Den mörka rutan med tre knappar i fillistan är borta, och vyerna
  heter som korten.
- Prototypen: verktygsfältet är tillbaka som i dagens beta — *Ångra, Gör om, Sortera, Filter,
  Dubbletter, Städa ▾, Sammanfatta* — överst i arbetsytan under jobbkorten, utan *Flera filer* (som
  nu väljs i fillistan) och utan Pivot (som vilar). Städa-menyn har fått raden *Räkna först…* som
  öppnar en panel med antal celler per städning. Kolumnens verktyg nås från kolumnmenyn (⋮).
- Prototypen: jobbkorten står kvar som flikar överst i *Hämta kolumner*, *Jämför*, *Lägg ihop rader*
  och *Fyll mall*, med det man är inne i markerat och *Tillbaka till tabellen* till höger; ett klick
  på ett annat kort byter jobb direkt. Sortera, Filter och Dubbletter i verktygsfältet öppnar sin
  panel vid ett klick och stänger den vid nästa, med knappen nedtryckt så länge panelen är uppe.
  Fillistan är en rad per fil (kryss, namn, system; rader och kolumner i tooltipen) och går att fälla
  ihop till en smal list.
- Prototypen: filerna är flikar i överkanten igen, som i dagens beta, med ett kryss på varje flik.
  Kryssa i två så fälls jobbkorten ut under raden. Fillistan till vänster är borta, och *Öppna* och
  *Profiler…* står i app-raden som förut.
- Hämta kolumner, steg två: chipsen under *Kolumner att hämta* visar tydligt vad som följer med (✓,
  fylld) och vad som valts bort (+, streckad), med antalet som *9 av 11*. Nyckelkolumnen är låst när
  raderna ur båda filerna tas med, och säger varför.
- Hämta kolumner: rutorna *saknas i …* och *finns bara i …* är knappar som öppnar *Beta av resten*
  direkt, där raderna paras för hand, skrivs av eller exporteras. Verkstadens fot säger hur man
  hittar tillbaka (⟡ på fliken, *Fortsätt* i statusraden) i stället för *Flera filer*.
- Alla fyra flerfilsjobben har valet *Resultatet: Ny fil / I {filen}* i foten, med *Ny fil* som förval så
  att ingen källfil skrivs av misstag. *I samma fil* skriver resultatet in i stommen (mallen eller
  första källan för Lägg ihop rader) som ett ångra-steg. Jämför i *Ny fil* skriver svaret i en kopia
  av vänsterfilen och rör inte filerna.
- Hämta kolumner steg 1 har *Titta i filerna* längst ned: en hopfällbar remsa med de första raderna ur
  båda filerna sida vid sida, regelns kolumner markerade, och klick på en rubrik sätter kolumnen i regeln.
  Öppen från start när fönstret är minst 820 px högt.
- Rutan *finns bara i {filen}* i Hämta kolumner har kryssrutan *Ta med dem ändå, som egna rader sist*
  (samma val som *Alla rader ur båda filerna* under Fler val).
  Förhandsvisningen visar alla rester (bara i den andra filen, utan partner) före de matchade raderna.
- Diskreta märken i rubrikerna, på som standard och avstängbara i inställningarna: *N× dubblett* på
  kolumner som till största del är unika men har upprepningar (klick öppnar Dubbletter för kolumnen),
  och *≈ kolumn* på kolumner som till största del har samma värden som en kolumn till vänster.
  Lika kolumner får samma färgton i rubrik och celler; klick på märket ger *Flytta intill*, dölj, ta bort
  och *Stäng av märkena*.
- Rader som ligger kvar att beta av i en påbörjad sammanslagning märks vid radnumret i källflikarna.
- *Städa* i verktygsfältet öppnar panelen till höger direkt (växlar som Sortera/Filter/Dubbletter); listan
  från knappen är borta.
- Städa-panelen ombyggd: ett kort per städning med symbol, beskrivning och antal celler, i grupperna
  Blanksteg och osynligt, Skiftläge (per kolumn) och Tomt; under korten *Så här blir det* med upp till tre
  värden före → efter för det ikryssade (mellanslag visas som ␣).
  Rena kort går inte att kryssa i. Byter man kolumn med panelen uppe följer omfånget med till kolumnen,
  och rubrikklick öppnar kolumnverktygen bara när ingen panel står uppe.
- *Slå ihop kolumner*: markera två eller fler kolumner och välj det i cellmenyn eller i kolumnpanelen
  (gruppen Dela upp och slå ihop). Mallverktyget öppnar förifyllt med kolumnerna och ett val av tecken
  emellan: mellanslag, komma, bindestreck, inget eller eget.
- *Minnet*, steg 1: rader och kolumner du tar bort kan läggas i ett minne via *Kom ihåg?* i notisen
  (frågan om att slå på ställs första gången). Nästa fil som har dem får gruppen *Ur Minnet* överst i
  Städa, förkryssad. Knappen *Minnet* i verktygsfältet visar hur många som finns i filen och öppnar panelen. En rad känns igen när något av de ikryssade värdena
  stämmer. Panelen nås också från Städa och kugghjulet: posterna går att ändra, lägga till för hand och glömma;
  *I de öppna filerna* visar vad Minnet känner igen i varje fil; spara till fil, läs in fil. Själva städningen
  ligger under Städa, där kortet *Även i N filer till* tar de andra öppna filerna i samma svep.
- *Minnet*, steg 2: kolumnernas plats. Flyttar du en kolumn frågar notisen *Kom ihåg?*: på plats N, eller intill
  en granne. Städa får kortet *Ordna kolumnerna* när filen inte stämmer. Kolumner som ska bort har valet
  *Exakt* eller *Ungefär* för namnet, och en utökad kontroll där innehållet ska likna ett sparat prov
  (typ och upp till femtio värden, minst en tiondel ska finnas). Minnesfilen är version 2.
- *Minnet*, steg 3: namnvarianter. Nämner Minnet en kolumn som saknas i filen står den under *Saknas i …* med
  frågan *Heter den något annat här?*; ett val, och namnen räknas som samma kolumn överallt i Minnet. Avsnittet
  *Namn som betyder samma sak* går att redigera för hand.
- *Minnet*, steg 4: verktygsregler och ny panel. Efter ett verktyg (datum, tal, telefon, e-post, ersätt, dela, städning)
  frågar notisen *Kom ihåg?*; regeln får *Föreslå under Städa* eller *Gör det automatiskt* (körs när en fil med
  kolumnen öppnas, med notis och Ångra), och för datum *Skriv över* eller *Egen kolumn*. Panelen är en regellista
  med filter (Rader, Kolumner, Plats, Verktyg, Namn), klartextmeningar och *+ Ny regel*. Siffran för vad Minnet
  känner igen står på Städa-knappen.
- *Minnet*, steg 5: flera namngivna minnen i webbläsaren (väljare överst i panelen, Nytt…, byt namn, ta bort), ett
  per sorts fil. *+ Ny regel* har sorten som flikar och kan skapa en verktygsregel direkt (datum, tal, telefon,
  städning) för en viss kolumn eller *alla datumkolumner* och så vidare. Kolumner som ska bort kryssas för ur filen.
  Ny utökad kontroll *Samma sorts fil*: minst åtta av tio kolumnnamn från filen kolumnen togs bort i ska finnas;
  fingeravtrycket visas som chips, överstrukna där namnet saknas i den öppna filen. I redigerarna går det att klicka
  på en kolumnrubrik eller cell i tabellen i stället för att skriva. Minnen kan kopieras. *Samma kolumn, olika namn*
  har förklaring och exempel. En radregel kan kräva *alla på samma rad* i stället för *något av värdena*. Under Städa
  står varje regel ur Minnet som eget kort med raderna den träffar, och varje kolumn som ska bort för sig. Redigerarna
  har *Kör nu i filen*: regeln körs som den står, utan att sparas, med Ångra. Fingeravtrycket och provet går att
  redigera: ta bort och lägga till namn respektive värden, byta provets typ, ta om från den öppna filen.
- Dubbletter-panelen har en egen del *Lika kolumner*: paren med färgton och andel, *Lägg intill*, *Dölj*,
  *Lägg alla intill varandra* och kryssrutan *Färga i tabellen*. Knappen Dubbletter får en prick när sådana
  par finns. Åtta toner i stället för fyra.
- Att markera en kolumn via rubriken tar fram kolumnpanelen till höger (stängs med ✕); cellklick gör det inte.
- Cellmenyn är kortare: förklaringsraderna borta, *Fler verktyg* (nio rader) ersatt av *Verktyg för {kolumnen}…*
  som öppnar kolumnpanelen, och *Radens åtgärder* heter *Raden*.
- Kolumnmenyn: förklaringsraderna borta; under *Mer* är infoga vänster/höger och flytta först/sist
  hopfällda till *Infoga tom kolumn ›* och *Flytta ›*.
- Kolumnpanelens kort har symboler (kalender, 123, lur, @, Σ …) i stället för tabellbilder; de två
  Dela-verktygen behåller tabellbilden, som visar hur kolumner respektive rader läggs till.
- Kolumnpanelen: det som passar kolumnen ligger i en egen markerad del överst med märket *Passar*; resten
  i grupper (Skriv om värdena, Dela upp, Nya kolumner ur den här, Byt ut).
- Verktyget fungerar i ett smalt fönster. Under 1100 px får tabellen hela bredden och kolumnlistan
  och högerpanelen blir lådor som skjuts in över den: *Kolumner* och *Inspektör* i statusraden öppnar
  dem, ett verktyg öppnar sin låda självt, och krysset, Escape eller ett klick utanför stänger.
  App-raden och redigeringsfältet rullar i sidled när de inte får plats. Förut fanns inte
  en enda breddregel, och på en halv skärm var tabellen en strimma mellan två paneler.
- Frågor som *Stänga filen?*, *Kasta arbetet?* och namnbyte på en kolumn är appens egna dialoger
  i stället för webbläsarens rutor: de följer temat och språket, Enter bekräftar och Escape avbryter.
- Inställningarna är en dialog (kugghjulet eller `Ctrl+,`): tema, täthet, verktygsfält, språk, lagring
  och version på ett ställe. Tätheten gick förut inte att ändra alls. Sol/måne-knappen i app-raden är
  borta; temat väljs i dialogen eller växlas från paletten.
- `Ctrl+X` klipper ut markeringen och `Ctrl+A` markerar allt. Båda står i cellmenyn och i paletten, och
  genvägarna där kommer nu ur samma lista som tangentbordet lyssnar på. Gör om går också med `Ctrl+Skift+Z`.

### Ändrat
- Verktygen bor i en och samma behållare, med en fast fot: primär knapp till höger (Enter), *Avbryt*
  eller *Stäng* bredvid (Escape), och en röd knapp längst till vänster för det som tar bort. Enter
  tillämpar när du står i ett fält i panelen; Escape lämnar fältet först och stänger sedan. En dialog
  tar fokus till sitt första fält och lämnar tillbaka det när den stängs.
- Sortera och Filter stängs med *Stäng* i stället för *Klar*; Dubbletter avbryts med *Avbryt*.
  Profilernas *Stäng* är inte längre en primärknapp.

### Rättat
- En notis lägger sig inte längre ovanpå en öppen meny. Direkt efter en åtgärd kunde den täcka
  menyposterna i flera sekunder, så att de inte gick att klicka på.
- Jämför med svaret i en ny fil färgade cellerna i originalfilen i stället för i kopian. Nu färgas kopian.
- Högerklick på en rubrik i en markering över flera kolumner ger *Ta bort de N kolumnerna* och *Dölj de N
  kolumnerna*, som tar alla markerade (ett steg under Ångra). Förut togs bara den klickade kolumnen bort.
- Texter som stod kvar på svenska i det engelska gränssnittet går nu genom översättningen: notiserna i
  Beta av resten, radnumrets ring vid dubbletter, "Går inte att tolka", restraden i Hämta kolumner,
  kolumnen *Källa* i Lägg ihop rader, "dold"/"(namnlös)" i Översikt, "med BOM" i statusraden, cellmenyns
  *Skriv ett värde…*, notiserna när inga rader kan tas bort och stegens namn i historiken.

## [0.2.0-beta.1] – 2026-11-05

Första betan. Samma kod som CSV-Tool 0.1.0 plus beta-identiteten.

### Tillagt
- Beta-märke i app-raden med versionsnummer och länk till den stabila utgåvan.
- `docs/GRANSKNING-2026-11.md`: genomgång av vad som saknas och vad som kan bli bättre, med roadmap.
- `docs/UTVECKLING.md`: hur beta och stable hänger ihop.

### Ändrat
- Kanalen (`beta`/`stabil`) är en byggflagga, `VITE_KANAL`, läst i `src/version.ts`. Betan sparar under
  egna nycklar (`csv-verkstan-beta.*`, IndexedDB `csv-verkstan-beta`) så att den aldrig rör den stabila
  utgåvans sparade flikar, profiler och inställningar.
- Dokumenttiteln är `CSV-verkstan beta` i betan.

[Ej släppt]: https://github.com/timpan8/CSV-Tool-beta/compare/v0.2.0-beta.1...HEAD
[0.2.0-beta.1]: https://github.com/timpan8/CSV-Tool-beta/releases/tag/v0.2.0-beta.1
