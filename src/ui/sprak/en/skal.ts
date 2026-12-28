/**
 * Engelska motsvarigheter till gränssnittets svenska text.
 *
 * Nyckeln *är* den svenska texten. Se `sprak.ts` för varför: koden ska gå att
 * läsa utan att slå upp något, och en text som saknas här faller tillbaka på
 * svenskan i stället för att visa en nyckel.
 *
 * **Ordboken är avsiktligt bara etiketter.** Sorteringen är fortfarande
 * svensk, tal skrivs fortfarande `1 240,50` och datumverktyget läser
 * fortfarande `augusti`. Texterna nedan säger det där det spelar roll, i
 * stället för att låta någon upptäcka det när en lista sorteras "fel".
 *
 * Ordningen följer gränssnittet, inte alfabetet: att leta efter en mening går
 * snabbare när den står bredvid sina grannar på skärmen.
 *
 * Den här modulen är **skalet** — ytan man möter oavsett vad man gör: tomma
 * läget, verktygsraden, statusraden, flikraden, rutnätet, paletten, menyerna
 * och notiserna.
 */
export const SKAL: Record<string, string> = {
  /* ---------- Tomma läget ---------- */
  'Släpp dina filer här': 'Drop your files here',
  'CSV, TXT, tabbseparerad text eller Excel (.xlsx)':
    'CSV, TXT, tab-separated text or Excel (.xlsx)',
  'Välj fil…': 'Choose file…',
  '…eller klistra in data direkt med Ctrl+V': '…or paste data straight in with Ctrl+V',
  'Inget laddas upp.': 'Nothing is uploaded.',
  'Filen öppnas i din webbläsare och lämnar aldrig datorn. Verktyget kan inte skicka data någonstans — det är låst i sidans säkerhetspolicy och går att kontrollera i utvecklarverktygen.':
    'The file opens in your browser and never leaves this computer. The tool cannot send data anywhere — that is locked down in the page’s security policy, and you can verify it in the developer tools.',
  'Prova utan egen fil': 'Try it without a file of your own',
  'Öppna exempelfil': 'Open example file',
  'Öppna två filer att slå ihop': 'Open two files to merge',
  'Det här kan du göra': 'Here is what you can do',
  'Öppna och städa CSV · sortera och filtrera · hitta dubbletter · slå ihop två filer · exportera Excel-vänligt':
    'Open and clean CSV · sort and filter · find duplicates · merge two files · export Excel-friendly',

  /* ---------- Verktygsraden ---------- */
  Öppna: 'Open',
  Sortera: 'Sort',
  Filter: 'Filter',
  Dubbletter: 'Duplicates',
  Städa: 'Clean',
  'Flera filer': 'Multiple files',
  'Sammanfatta…': 'Summarise…',
  'Profiler…': 'Profiles…',
  Exportera: 'Export',
  Ångra: 'Undo',
  'Gör om': 'Redo',
  'Flernivåsortering med svensk bokstavsordning. Ändrar bara ordningen, aldrig värdena.':
    'Multi-level sorting in Swedish alphabetical order. Changes the order only, never the values.',
  'Visa bara de rader som stämmer med dina regler. Raderna finns kvar.':
    'Show only the rows matching your rules. The rows are still there.',
  'Hitta rader som är lika i de kolumner du väljer, och visa dem grupperade.':
    'Find rows that are alike in the columns you choose, and show them grouped.',

  /* ---------- Statusraden ---------- */
  'Ingen fil öppen': 'No file open',
  Inspektör: 'Inspector',
  'Visa kolumnlistan över tabellen': 'Show the column list over the table',
  'Visa kolumninspektören över tabellen': 'Show the column inspector over the table',
  'Stäng panelen': 'Close the panel',
  'Rader ▾': 'Rows ▾',
  '● Allt lokalt': '● All local',
  'Visa alla rader': 'Show all rows',
  'Sortera om': 'Sort again',
  'Ta bort sorteringen': 'Remove the sorting',
  'Snabbsumma för markeringen': 'Quick sum for the selection',
  'Så här är raderna sorterade.': 'This is how the rows are sorted.',
  'Ordningen räknades innan de senaste ändringarna. Raderna ligger kvar där de var.':
    'The order was computed before the latest changes. The rows are still where they were.',
  Fortsätt: 'Continue',
  'Verktyget kan inte skicka data någonstans. Filerna sparas i din egen webbläsare så att de finns kvar nästa gång. Klicka för att se vad som ligger där och rensa alltihop.':
    'The tool cannot send data anywhere. Files are saved in your own browser so they are still here next time. Click to see what is stored and clear all of it.',
  'Sorterat: {0}': 'Sorted: {0}',

  /* ---------- Mallkolumner ---------- */
  Uppdatera: 'Update',
  'Uppdatera ur mallen': 'Update from the template',
  'Ändra mallen…': 'Change the template…',
  'Stäng av mallen': 'Turn the template off',
  'Slå på mallen igen': 'Turn the template back on',
  'kolumnen slutar följa sina källor, men mallen finns kvar':
    'the column stops following its sources, but the template stays',
  'Mallen är avstängd. Slå på den i kolumnmenyn.':
    'The template is turned off. Turn it back on from the column menu.',
  '{0} är inaktuell': '{0} is out of date',
  '{0} mallkolumner är inaktuella': '{0} template columns are out of date',
  'Byggd ur en mall.': 'Built from a template.',
  'Byggd ur en mall. Källorna har ändrats sedan kolumnen fylldes.':
    'Built from a template. The sources have changed since the column was filled.',
  'Kolumnen byggdes ur en mall, och källorna har ändrats sedan dess.':
    'The column was built from a template, and the sources have changed since.',
  'Mallen pekar på en kolumn som inte finns längre. Kolumnen står kvar som den är.':
    'The template points at a column that no longer exists. The column stays as it is.',
  'Mallen går inte att köra.': 'The template cannot be run.',
  'källorna har ändrats sedan kolumnen fylldes':
    'the sources have changed since the column was filled',
  'källorna är oförändrade': 'the sources are unchanged',
  'mallen pekar på {0}, som inte finns': 'the template points at {0}, which does not exist',
  'Stängde av mallen för {0}': 'Turned off the template for {0}',
  'Slog på mallen för {0}': 'Turned the template for {0} back on',
  'Uppdaterade {0} ur mallen': 'Updated {0} from the template',
  'Uppdaterade {0} ur sina mallar': 'Updated {0} from their templates',
  'Uppdaterade {0} — {1} ändrades.': 'Updated {0} — {1} changed.',
  '{0} var redan aktuell.': '{0} was already up to date.',
  '{0} kunde inte uppdateras: mallen pekar på {1}, som inte finns.':
    '{0} could not be updated: the template points at {1}, which does not exist.',
  '{0} markerade': '{0} selected',
  '{0} unika': '{0} unique',
  '{0} av {1} rader': '{0} of {1} rows',
  '{0} rader': '{0} rows',
  '{0} kolumner': '{0} columns',
  '{0} kvar att beta av': '{0} left to work through',
  '{0} kom inte med': '{0} did not come along',
  'Sammanslagningen {0} är påbörjad och har rader kvar att beta av.':
    'The merge {0} is under way and still has rows to work through.',

  /* ---------- Flikraden ---------- */
  Namnlös: 'Untitled',
  'Stäng {0}': 'Close {0}',
  'Nytt namn för {0}': 'New name for {0}',
  'Byt namn på filen {0}…': 'Rename the file {0}…',

  /* ---------- Färg ---------- */
  Färg: 'Colour',
  Blå: 'Blue',
  Orange: 'Orange',
  Grön: 'Green',
  Gul: 'Yellow',
  Rosa: 'Pink',
  Lila: 'Purple',
  Röd: 'Red',
  'Ta bort färg': 'Remove colour',
  'Färga raden': 'Colour the row',
  Kolumnfärg: 'Column colour',
  'Färga alla celler': 'Colour every cell',
  'Cellerna hade ingen färg.': 'The cells had no colour.',
  'Cellerna hade redan den färgen.': 'The cells already had that colour.',
  'Tog bort färgen från {0}.': 'Removed the colour from {0}.',
  'Färgade {0}.': 'Coloured {0}.',
  'Tog bort färgen från {0}': 'Removed the colour from {0}',
  'Färgade {0} {1}': 'Coloured {0} {1}',
  'Färga markeringen {0}': 'Colour the selection {0}',
  'Ta bort färg från markeringen': 'Remove colour from the selection',
  'Kolumnfärg på {0}: {1}': 'Column colour on {0}: {1}',
  'Ta bort kolumnfärgen på {0}': 'Remove the column colour on {0}',
  'Namnet följer med till exporten och till Excel-bladet.':
    'The name carries over to the export and to the Excel sheet.',
  'Påbörjad sammanslagning med rader kvar att beta av':
    'Merge under way, with rows left to work through',

  /* ---------- Rutnätet ---------- */
  'Inga rader att visa.': 'No rows to show.',
  'Klicka för att sortera. Skift-klick lägger till en nivå.':
    'Click to sort. Shift-click adds another level.',
  'Sorterat på {0}, {1}. Klicka för att vända.': 'Sorted by {0}, {1}. Click to reverse.',
  stigande: 'ascending',
  fallande: 'descending',
  'Meny för kolumnen {0}': 'Menu for the column {0}',
  'Dra för att ändra bredd. Dubbelklicka för att anpassa efter innehållet.':
    'Drag to change the width. Double-click to fit the contents.',
  'Radens nummer i källfilen. Ändras inte av sortering eller filtrering.':
    'The row’s number in the source file. Sorting and filtering do not change it.',
  'Raden är identisk med de andra i sin grupp i varje kolumn.':
    'The row is identical to the others in its group in every column.',
  'Tillagd rad — fanns inte i filen': 'Added row — was not in the file',
  'Tabellen {0}': 'The {0} table',
  'Rad {0} i filen': 'Row {0} in the file',
  '. Identisk med de andra i sin dubblettgrupp.': '. Identical to the others in its duplicate group.',
  '. Klicka för att markera raden.': '. Click to select the row.',
  'ny kolumn': 'new column',

  /* ---------- Menyer och kolumnåtgärder ---------- */
  'Byt namn…': 'Rename…',
  'Duplicera kolumnen': 'Duplicate the column',
  'Visa kolumnen': 'Show the column',
  'Dölj kolumnen': 'Hide the column',
  'Lägg till kolumn med löpnummer': 'Add a column of row numbers',
  'Anpassa bredden efter innehållet': 'Fit the width to the contents',
  'Sortera A→Ö': 'Sort A→Z',
  'Sortera Ö→A': 'Sort Z→A',
  'Lägg till som sorteringsnivå': 'Add as a sorting level',
  'Klicka för att öppna sorteringspanelen': 'Click to open the sorting panel',
  'Filtrera på kolumnen…': 'Filter on the column…',
  'Visa rader som inte går att tolka': 'Show rows that cannot be read',
  'Fler verktyg': 'More tools',
  'Ta bort kolumnen': 'Delete the column',
  'Infoga rad ovanför': 'Insert a row above',
  'Infoga rad nedanför': 'Insert a row below',
  'Dubblera markerade rader': 'Duplicate the selected rows',
  'Ta bort markerade rader': 'Delete the selected rows',
  'Klipp ut': 'Cut',
  Kopiera: 'Copy',
  'Klistra in': 'Paste',
  'Klistra in som ny fil': 'Paste as a new file',
  'lämnar den här tabellen orörd': 'leaves this table untouched',
  'Fyll markeringen med ett värde…': 'Fill the selection with a value…',
  'Skriv ett värde…': 'Type a value…',
  'Fyll nedåt': 'Fill down',
  'Ta bort helt tomma rader': 'Delete completely empty rows',
  'Ta bort helt tomma kolumner': 'Delete completely empty columns',
  Stäng: 'Close',
  'Stäng vyn': 'Close the view',
  'Något gick fel i vyn: {0}': 'Something went wrong in the view: {0}',

  /* ---------- Paletten ---------- */
  'Sök bland kommandon': 'Search commands',
  'Inget kommando matchar': 'No command matches',
  Fil: 'File',
  Tabell: 'Table',
  Kolumn: 'Column',
  Rader: 'Rows',
  Verktyg: 'Tools',
  Visa: 'View',
  'Öppna fil…': 'Open file…',
  'Exportera…': 'Export…',
  'Sök…': 'Search…',
  'Sortera…': 'Sort…',
  'Filter…': 'Filter…',
  'Dubbletter…': 'Duplicates…',
  'Slå ihop med en annan fil…': 'Merge with another file…',
  'Rader som hör ihop läggs sida vid sida, matchat på en nyckel.':
    'Rows that belong together are placed side by side, matched on a key.',
  'Fortsätt beta av resten…': 'Carry on with the rest…',
  'Tar upp den påbörjade sammanslagningen {0} igen.': 'Picks up the merge {0} where you left it.',
  'Gruppera och summera…': 'Group and summarise…',
  'En rad per grupp: summa Belopp per Ort, antal ordrar per kund.':
    'One row per group: sum of Amount by City, number of orders per customer.',
  'Kolumnöversikt…': 'Column overview…',
  'Alla kolumner med ifyllnad, unika värden, problem och förslag.':
    'Every column with fill rate, unique values, problems and suggestions.',
  'Kombinera filer…': 'Combine files…',
  'Filerna läggs på varandra, kolumner som betyder samma sak i samma spalt.':
    'The files are stacked, with columns that mean the same thing in the same place.',
  'Fyll en mall med data…': 'Fill a template with data…',
  'En fil med bara rubriker bestämmer formen, data hämtas ur de filer du väljer.':
    'A file with headers only sets the shape; the data is taken from the files you choose.',
  'Det här är betaversionen. Klicka för den stabila.': 'This is the beta version. Click for the stable one.',
  'Spara den här filens arbetsgång och kör om den på nästa fil.':
    'Save this file’s steps and run them again on the next file.',
  'Glöm sparade filer': 'Forget saved files',
  'Tömmer det verktyget sparat i webbläsaren. Flikarna du har öppna står kvar.':
    'Clears what the tool has saved in the browser. The tabs you have open stay put.',
  'Börja om…': 'Start over…',
  'Stänger alla filer, kastar en påbörjad sammanslagning och tömmer webbläsarens lagring. Sidan laddas om.':
    'Closes every file, discards a merge in progress and clears the browser’s storage. The page reloads.',
  'Öppnar det du kopierat som en egen flik i stället för att skriva in det i tabellen du står i.':
    'Opens what you copied as its own tab instead of writing it into the table you are in.',
  'En ny kolumn först i filen med 1, 2, 3 … i radernas nuvarande ordning. Numret följer med vid export, så det går att sortera tillbaka.':
    'A new column first in the file with 1, 2, 3 … in the rows’ current order. The number is exported too, so you can sort your way back.',
  'Infoga en ny kolumn': 'Insert a new column',
  'Byt namn på {0}…': 'Rename {0}…',
  'Duplicera {0}': 'Duplicate {0}',
  'Dölj {0}': 'Hide {0}',
  'Visa {0}': 'Show {0}',
  'Ta bort {0}': 'Delete {0}',
  'Filtrera på {0}…': 'Filter on {0}…',
  'Visa ogiltiga värden i {0}': 'Show invalid values in {0}',
  'Byt ljust eller mörkt läge': 'Switch light or dark mode',
  Skift: 'Shift',
  Markering: 'Selection',
  'Markera allt': 'Select all',
  'Inte tillgängligt just nu.': 'Not available right now.',
  'Skriver in det du kopierat i tabellen, från den markerade cellen.':
    'Writes what you copied into the table, starting at the selected cell.',
  'Byt språk till engelska': 'Switch language to Swedish',
  'Gränssnittets text byter språk. Sortering, tal och datum följer alltid svenska regler.':
    'The interface text changes language. Sorting, numbers and dates always follow Swedish rules.',

  /* ---------- Notiser ---------- */
  'Klistrade in {0}.': 'Pasted {0}.',
  'Klippte ut {0}.': 'Cut {0}.',
  'Öppna som ny fil i stället': 'Open as a new file instead',
  'Tömde {0}.': 'Emptied {0}.',
  'Fyllde {0}.': 'Filled {0}.',
  'Fyllde nedåt i {0}.': 'Filled down into {0}.',
  'Cellerna hade redan det värdet.': 'The cells already had that value.',
  'Ångrade: {0}': 'Undone: {0}',
  'Gjorde om: {0}': 'Redone: {0}',
  'Tog bort {0} som var helt tomma': 'Deleted {0} that were completely empty.',
  'Lade till {0} med löpnummer 1–{1}.': 'Added {0} with row numbers 1–{1}.',
  'Urklippet är tomt.': 'The clipboard is empty.',
  'Webbläsaren tillät inte att urklippet lästes. Tryck Ctrl+V i stället.':
    'The browser did not allow reading the clipboard. Press Ctrl+V instead.',
  'Webbläsaren tillät inte att urklippet lästes. Tryck Ctrl+Skift+V i stället.':
    'The browser did not allow reading the clipboard. Press Ctrl+Shift+V instead.',
  'Det sparade är borta. Flikarna du har öppna står kvar, och det du gör härnäst sparas som vanligt.':
    'The saved data is gone. The tabs you have open stay put, and what you do next is saved as usual.',

  /* ---------- Börja om ---------- */
  'Börja om': 'Start over',
  'Stänger allt och tömmer webbläsarens lagring':
    'Closes everything and clears the browser’s storage',
  'Rensa allt': 'Clear everything',
  Avbryt: 'Cancel',
  'Det här försvinner': 'This is what goes',
  'Räknar…': 'Counting…',
  'öppna filer': 'open files',
  ', tillsammans {0}': ', {0} altogether',
  'påbörjad sammanslagning — {0}': 'merge under way — {0}',
  ' med {0} beslut': ' with {0} decisions',
  'sparat i webbläsaren': 'saved in the browser',
  'webbläsaren säger inte hur mycket den sparat':
    'the browser does not say how much it has saved',
  'Det finns ingenting att rensa. Du kan börja om ändå — sidan laddas då bara om.':
    'There is nothing to clear. You can start over anyway — the page will simply reload.',
  'Sidan laddas om till sist. Det är det som gör att webbläsaren faktiskt lämnar tillbaka minnet; att bara stänga flikarna räcker inte, eftersom den själv bestämmer när den städar.':
    'The page reloads at the end. That is what makes the browser actually hand the memory back; closing the tabs alone is not enough, because it decides for itself when to clean up.',
  '{0} har ändringar som inte exporterats. De går inte att få tillbaka efteråt — exportera först om du vill behålla dem.':
    '{0} have changes that were never exported. There is no getting them back afterwards — export first if you want to keep them.',

  /* ---------- Ångra-stegens namn ---------- */
  /*
   * De sätts när steget görs och byter inte språk efteråt — historiken är en
   * logg, och en logg som skrivs om i efterhand är ingen logg. Se `edits.ts`.
   */
  'Ändrade {0}: ”{1}” → ”{2}”': 'Changed {0}: “{1}” → “{2}”',
  'Tömde {0}': 'Emptied {0}',
  'Satte {0} till ”{1}”': 'Set {0} to “{1}”',
  'Fyllde nedåt i {0}': 'Filled down in {0}',
  'Klistrade in {0}': 'Pasted {0}',
  'Tog bort {0}': 'Removed {0}',
  'Infogade {0}': 'Inserted {0}',
  'Dubblerade {0}': 'Duplicated {0}',
  'Lade till {0} med löpnummer': 'Added {0} with sequence numbers',
  '{0} i {1}': '{0} in {1}',
  '{0} — {1}': '{0} — {1}',
  'Ångra (Ctrl+Z)': 'Undo (Ctrl+Z)',
  'Gör om (Ctrl+Y)': 'Redo (Ctrl+Y)',

  /* ---------- Kvarglömt i skalet ---------- */
  '{0} i {1}…': '{0} in {1}…',
  'Beta av resten': 'Work through the rest',
  'En av filerna är stängd, så det finns inga rader att beta av.':
    'One of the files is closed, so there are no rows left to work through.',
  'En rad per grupp: summa Belopp per Ort, antal ordrar per kund. Resultatet blir en ny flik.':
    'One row per group: total Belopp per Ort, number of orders per customer. The result becomes a new tab.',
  'Filen laddades ner.': 'The file was downloaded.',
  'Kombinera…': 'Combine…',
  'Slå ihop…': 'Merge…',
  'Jämför…': 'Compare…',
  'två kolumner mot varandra: vad är lika, vad skiljer sig, vad saknas':
    'two columns against each other: what matches, what differs, what is missing',
  'Jämför med en annan fil…': 'Compare with another file…',
  'Två kolumner mot varandra, rad för rad eller var som helst: lika, skiljer sig, saknas.':
    'Two columns against each other, row by row or anywhere: equal, different, missing.',
  'Sätt ihop data ur flera filer — bredvid varandra, ovanpå varandra, eller in i en mall.':
    'Put data from several files together — side by side, stacked, or into a template.',
  'rader som hör ihop läggs sida vid sida, matchat på en nyckel':
    'rows that belong together are placed side by side, matched on a key',
  'filerna läggs på varandra, kolumner som betyder samma sak i samma spalt':
    'the files are stacked, columns that mean the same thing in the same place',
  'en fil med bara rubriker bestämmer formen, data hämtas ur de filer du väljer':
    'a headings-only file decides the shape, the data is taken from the files you pick',
  'Raden': 'Row',
  'Verktyg för {0}…': 'Tools for {0}…',
  'Skriv ut filen som Excel eller CSV.': 'Write the file out as Excel or CSV.',
  'Trimma blanksteg, ändra skiftläge och städa bort det osynliga i markeringen.':
    'Trim whitespace, change letter case and clear out the invisible in the selection.',
  Töm: 'Empty',
  'Verktyget öppnar CSV, TXT, TSV och Excel-filer (.xlsx).':
    'The tool opens CSV, TXT, TSV and Excel files (.xlsx).',
  'Visa alla igen': 'Show all again',
  'Webbläsaren tillät inte kopiering till urklipp.':
    'The browser did not allow copying to the clipboard.',

  'Läser {0}': 'Reading {0}',
  'Släpp för att öppna som ny flik': 'Drop to open as a new tab',


  /* ---------- Notiser som etapp 23 lämnade som mallsträngar ---------- */
  'Innehållet är identiskt med den redan öppna fliken ”{0}”.':
    'The content is identical to the already open tab “{0}”.',
  '{0} öppnad — {1} rader, {2} kolumner.': '{0} opened — {1} rows, {2} columns.',
  'Identisk med ”{0}”.': 'Identical to “{0}”.',
  '1 sak att titta på.': '1 thing to look at.',
  '{0} saker att titta på.': '{0} things to look at.',
  'Kunde inte öppna {0}: {1}': 'Could not open {0}: {1}',
  'Kolumnen ”{0}” togs bort.': 'The column “{0}” was deleted.',
  'Rader har lagts till eller tagits bort sedan sist, så verkstadens par pekade inte längre på rätt rader. De har kastats.':
    'Rows have been added or deleted since last time, so the workbench’s pairs no longer pointed at the right rows. They have been thrown away.',
  'Visar {0} rader där ”{1}” inte går att tolka.':
    'Showing {0} rows where “{1}” cannot be read.',
  '{0} kopierade. Klistra in direkt i Excel.': '{0} copied. Paste straight into Excel.',
  'Inga helt tomma rader hittades.': 'No completely empty rows were found.',
  'Tog bort {0} som var helt tomma.': 'Removed {0} that were completely empty.',
  'Inga helt tomma kolumner hittades.': 'No completely empty columns were found.',
  '{0}: inget att ändra i markeringen.': '{0}: nothing to change in the selection.',
  '{0} — {1} ändrades i {2}.': '{0} — {1} changed in {2}.',
  'Filtrera på ”{0}”': 'Filter on “{0}”',
  'Cellen är tom. Filtrera på kolumnen i stället.':
    'The cell is empty. Filter on the column instead.',
  'Sortera på {0}': 'Sort by {0}',
  'Gruppera på {0}…': 'Group by {0}…',
  'Behöll {0} och tog bort {1}.': 'Kept {0} and removed {1}.',
  'Tog bort {0}.': 'Removed {0}.',
  'Tog bort {0} som var dubbletter.': 'Removed {0} that were duplicates.',
  '{0} från förra besöket är tillbaka. Ångra-historiken börjar om.':
    '{0} from your last visit are back. The undo history starts over.',
  'En påbörjad sammanslagning {0} finns kvar med {1} beslut.':
    'A merge in progress, {0}, is still there with {1} decisions.',


  /* ---------- Etapp 25: app-raden, hörnet, redigeringsfältet ---------- */
  Redigering: 'Editing',
  Språk: 'Language',
  Inställningar: 'Settings',
  'Stänga {0}?': 'Close {0}?',
  'Filen har ändringar som inte exporterats.': 'The file has changes that have not been exported.',
  'Filen används av en påbörjad sammanslagning med {0} beslut. Stänger du fliken går de förlorade.':
    'The file is used by a merge in progress with {0} decisions. Closing the tab loses them.',
  'Stäng ändå': 'Close anyway',
  'Fyll {0}': 'Fill {0}',
  Fyll: 'Fill',
  'Byt namn på {0}': 'Rename {0}',
  'Nytt namn': 'New name',
  'Byt namn': 'Rename',
  'Inställningar…': 'Settings…',
  'Valen sparas i webbläsaren och slår igenom direkt.': 'The choices are saved in the browser and apply at once.',
  Tema: 'Theme',
  'Följer systemet': 'Follows the system',
  Ljust: 'Light',
  Mörkt: 'Dark',
  Täthet: 'Density',
  Kompakt: 'Compact',
  Luftig: 'Airy',
  'Radhöjden i tabellen. Kompakt visar fler rader på skärmen.':
    'The row height in the table. Compact shows more rows on screen.',
  Lagring: 'Storage',
  'Öppna filer, profiler och de här valen sparas i din webbläsare. Ingenting lämnar datorn.':
    'Open files, profiles and these choices are saved in your browser. Nothing leaves the computer.',
  Om: 'About',
  stabil: 'stable',
  Användarguiden: 'User guide',
  'Stabila utgåvan': 'Stable release',
  'Lägg till en rad sist': 'Add a row at the end',
  'Ingen påbörjad sammanslagning att gå tillbaka till.': 'No merge in progress to go back to.',
  'Filerna är stängda, så det finns inga rader att beta av. {0} beslut gick förlorade med dem — en fil som öppnas igen är en ny fil för verktyget, så besluten går inte att återansluta.':
    'The files are closed, so there are no rows left to work through. {0} decisions were lost with them — a file opened again is a new file to the tool, so the decisions cannot be reattached.',


  /* ---------- Fillistan och raden överst ---------- */
  'Filer':
    'Files',
  'Rader ur {0} läggs bredvid raderna i {1}, matchat på en nyckel.':
    'Rows from {0} are placed next to the rows in {1}, matched on a key.',
  'Två kolumner mot varandra: vad är lika, vad skiljer sig, vad saknas.':
    'Two columns against each other: what is equal, what differs, what is missing.',
  'Välj {0} för att sätta ihop med en annan fil':
    'Select {0} to combine it with another file',
  'påbörjad':
    'in progress',
  'sorterad':
    'sorted',
  'Sök i tabellen (Ctrl+F)':
    'Search the table (Ctrl+F)',
  'Läst som Excel med decimalkomma.':
    'Read as Excel with decimal comma.',
  'Läst som {0}, {1}.':
    'Read as {0}, {1}.',

  /* ---------- Verktygsstället ---------- */
  'ändrad':
    'edited',
  'Verktyg för kolumnen…':
    'Tools for the column…',
  'Mer':
    'More',
  '{0} tomma rader bort':
    '{0} empty rows removed',
  '{0} tomma kolumner bort':
    '{0} empty columns removed',
  'Inget att städa: allt var redan rent.':
    'Nothing to clean: everything was already clean.',
  'Städat':
    'Cleaned',
  'på':
    'on',
  'Byt namn på filen':
    'Rename the file',
  'Vad som städas':
    'What is cleaned',
  'Hela filen':
    'Whole file',
  'Kolumnen {0}':
    'Column {0}',
  'Kolumnen':
    'The column',
  'Filen är för stor för att räkna i förväg.':
    'The file is too large to count in advance.',
  'Inget av det ikryssade skulle ändra något.':
    'None of the ticked items would change anything.',
  '{0} ändras. Går att ångra.':
    '{0} will change. Can be undone.',
  'Filen':
    'File',
  'Läs datum skrivna på olika sätt och skriv dem på ett.':
    'Read dates written in different ways and write them one way.',
  'Läs tal med mellanslag, komma och valuta, och skriv dem rent.':
    'Read numbers with spaces, commas and currency, and write them clean.',
  'Skriv telefonnummer på samma sätt, med eller utan landskod.':
    'Write phone numbers the same way, with or without country code.',
  'Gör förnamn och efternamn av en e-postadress.':
    'Make first and last name out of an e-mail address.',
  'Dela en kolumn i flera, vid ett tecken eller ett mönster.':
    'Split a column into several, at a character or a pattern.',
  'Gör en rad per värde när en cell rymmer flera.':
    'Make one row per value when a cell holds several.',
  'Bygg en ny kolumn ur andra, som {Förnamn} {Efternamn}.':
    'Build a new column out of others, like {First name} {Last name}.',
  'Räkna med kolumnerna: summa, skillnad, procent.':
    'Calculate with the columns: sum, difference, percent.',
  'Sök ett värde eller mönster och ersätt det.':
    'Find a value or pattern and replace it.',

  /* ---------- Jobbvalet ---------- */
  'Hämta kolumner':
    'Fetch columns',
  'Lägg till uppgifter från {0}':
    'Add details from {0}',
  'Hitta skillnader och luckor':
    'Find differences and gaps',
  'Lägg ihop rader':
    'Stack rows',
  'Samla flera listor i en':
    'Gather several lists into one',
  'Vad vill du göra med filerna?':
    'What do you want to do with the files?',
  'Avmarkera':
    'Clear selection',
  'Kryssa i en fil till, så får du välja vad du vill göra med dem.':
    'Tick one more file and you get to choose what to do with them.',

  // Verktygen som ord i raden överst, och panelerna Städa / kolumnens verktyg
  'Det som passar innehållet står först.':
    'What fits the content comes first.',
  'Inget verktyg sticker ut för den här kolumnen.':
    'No tool stands out for this column.',
  'rent':
    'clean',
  'visas':
    'shown',
  'Gruppera':
    'Group',
  '‹ Tillbaka till tabellen':
    '‹ Back to the table',

  // Kolumnmenyns Mer, hopfällda par
  'Infoga tom kolumn': 'Insert empty column',
  'Till vänster': 'To the left',
  'Till höger': 'To the right',
  'Flytta': 'Move',
  'Först': 'First',
  'Sist': 'Last',

  // Märken i rubrikerna
  '. Kvar att beta av: hittar ingen partner i sammanslagningen.':
    '. Left to deal with: no partner in the merge.',
  '{0} värden förekommer mer än en gång ({1} rader extra). Klicka för att se dem.':
    '{0} values occur more than once ({1} extra rows). Click to see them.',
  '{0}× dubblett':
    '{0}× duplicate',
  '{0} av raderna har samma värde som {1}. Samma fält två gånger? Klicka för val.':
    '{0} of the rows have the same value as {1}. The same field twice? Click for options.',
  'Märken i rubrikerna':
    'Marks in the headers',
  'Små märken på kolumner som borde vara unika men har upprepningar, och på kolumner som till största del har samma värden som en annan.':
    'Small marks on columns that should be unique but repeat, and on columns that mostly hold the same values as another.',
  På: 'On',
  Av: 'Off',
  'Flytta intill {0}': 'Move next to {0}',
  'Stäng av märkena': 'Turn the marks off',
  '{0} kolumner liknar en annan': '{0} columns resemble another',

  // Minnet
  "Kom ihåg?":
    "Remember?",
  "Kolumnen ”{0}” ligger nu i Minnet.":
    "The column “{0}” is now in Memory.",
  "Minnet":
    "Memory",
  "Kom ihåg sådant här?":
    "Remember things like this?",
  "Slå på Minnet":
    "Turn on Memory",
  "Inte nu":
    "Not now",
  "Fråga inte igen":
    "Don't ask again",
  "Med Minnet på kan CSV-verkstan komma ihåg att kolumnen ”{0}” ska bort, och föreslå det under Städa nästa gång en fil har den.":
    "With Memory on, CSV-verkstan can remember that the column “{0}” should go, and suggest it under Clean the next time a file has it.",
  "Med Minnet på kan CSV-verkstan komma ihåg raderna du tar bort, känna igen dem i nästa fil och föreslå dem under Städa.":
    "With Memory on, CSV-verkstan can remember the rows you delete, recognise them in the next file and suggest them under Clean.",
  "Minnet gör aldrig något självt. Det lär sig bara när du trycker Kom ihåg?, och det som matchar visas i Städa där du väljer.":
    "Memory never acts on its own. It only learns when you press Remember?, and whatever matches is shown under Clean, where you decide.",
  "Det låg redan i Minnet.":
    "That was already in Memory.",
  "{0} ligger nu i Minnet.":
    "{0} now in Memory.",
  "Kom ihåg {0}":
    "Remember {0}",
  "Kom ihåg raden":
    "Remember the row",
  "Vilka värden känner igen den i andra filer?":
    "Which values identify it in other files?",
  "Lägg i Minnet":
    "Add to Memory",
  "Kryssa i minst ett värde.":
    "Tick at least one value.",
  "Raden räknas som samma när något av de ikryssade värdena stämmer. Skiftläge och blanksteg spelar ingen roll.":
    "A row counts as the same when any of the ticked values match. Case and whitespace don't matter.",
  "{0} ser inte ut som en minnesfil.":
    "{0} doesn't look like a memory file.",
  "Läs in fil…":
    "Load file…",
  "finns i filen":
    "in this file",
  "Glöm":
    "Forget",
  "Töm Minnet":
    "Empty Memory",
  "Minnet är tömt.":
    "Memory emptied.",
  "Ur Minnet":
    "From Memory",
  "Visa Minnet":
    "Show Memory",
  "Kolumnen {0} ska bort":
    "Column {0} should go",
  "{0} ska bort":
    "{0} should go",
  "Tog bort {0} ur Minnet":
    "Removed {0} from Memory",
  "{0} ur Minnet bort":
    "{0} from Memory removed",
  "Går att ångra.":
    "Can be undone.",
  "Rader och kolumner du tar bort och trycker Kom ihåg? på. Nästa fil som har dem får dem föreslagna under Städa.":
    "Rows and columns you delete and press Remember? on. The next file that has them gets them suggested under Clean.",
  ". Finns i Minnet: Städa kan ta bort den.":
    ". In Memory: Clean can remove it.",
  "I de öppna filerna":
    "In the open files",
  "inget":
    "nothing",
  "Raden ligger nu i Minnet.":
    "The row is now in Memory.",
  "Ändra":
    "Edit",
  "Ta bort värdet":
    "Remove the value",
  "+ Ett värde till":
    "+ Another value",
  "Spara":
    "Save",
  "Raden känns igen när något av värdena står under sin kolumn.":
    "The row is recognised when any of the values appears under its column.",
  "Kolumnens namn":
    "Column name",
  "+ En kolumn till":
    "+ Another column",
  "Exakt":
    "Exact",
  "Gruppen ligger nu i Minnet.":
    "The group is now in Memory.",
  "Inget prov sparat. Ta ett från den öppna filen, så sparas typen och upp till femtio värden.":
    "No sample saved. Take one from the open file: the type and up to fifty values are kept.",
  "Innehållet i {0} liknar inte provet: kolumnen skulle inte föreslås.":
    "The content of {0} doesn't resemble the sample: the column would not be suggested.",
  "Innehållet i {0} liknar provet.":
    "The content of {0} resembles the sample.",
  "Intill varandra, i den här ordningen, var de än hamnar.":
    "Next to each other, in this order, wherever they end up.",
  "Kolumnen ”{0}” flyttad till plats {1}.":
    "Column “{0}” moved to position {1}.",
  "Kolumner som hör ihop":
    "Columns that belong together",
  "Kom ihåg platsen för {0}":
    "Remember the position of {0}",
  "Lästes in: {0} nya poster.":
    "Loaded: {0} new entries.",
  "Med Minnet på kan CSV-verkstan komma ihåg var kolumnen ”{0}” ska ligga, och ordna den under Städa nästa gång en fil har den.":
    "With Memory on, CSV-verkstan can remember where the column “{0}” should sit, and arrange it under Clean the next time a file has it.",
  "Måste stavas precis så här.":
    "Must be spelled exactly like this.",
  "Namnet":
    "The name",
  "Nästa fil som har kolumnen får den ordnad under Städa.":
    "The next file that has the column gets it arranged under Clean.",
  "Ordna kolumnerna":
    "Arrange the columns",
  "Ordnade kolumnerna ur Minnet":
    "Arranged the columns from Memory",
  "Plats":
    "Position",
  "Platsen ligger nu i Minnet.":
    "The position is now in Memory.",
  "Provet: {0}, {1} olika värden. Minst en tiondel av filens värden ska finnas bland dem.":
    "The sample: {0}, {1} distinct values. At least a tenth of the file's values must be among them.",
  "Räknat från vänster. Finns flera på samma plats går den först som lades in först.":
    "Counted from the left. If several share a position, the one added first goes first.",
  "Ska ligga intill {0}":
    "Should sit next to {0}",
  "Ska ligga på plats {0}":
    "Should sit at position {0}",
  "Skiftläge och blanksteg spelar ingen roll.":
    "Case and whitespace don't matter.",
  "Städa…":
    "Clean…",
  "Ta bort":
    "Remove",
  "Ta prov från {0} i {1}":
    "Take a sample from {0} in {1}",
  "Ungefär":
    "Roughly",
  "exakt namn":
    "exact name",
  "innehåll kontrolleras":
    "content is checked",
  "kolumnerna ordnade":
    "columns arranged",
  "ordning":
    "order",
  "ur Minnet även i {0}":
    "from Memory also in {0}",
  "Även i {0} till":
    "Also in {0} more",
  "tal":
    "number",
  "datum":
    "date",
  "e-post":
    "email",
  "ja/nej":
    "yes/no",
  "Saknas i {0}":
    "Missing in {0}",
  "Heter den något annat här?":
    "Is it called something else here?",
  "{0} och {1} räknas nu som samma kolumn.":
    "{0} and {1} now count as the same column.",
  "Ett klick per ny namnvariant, sedan känns den igen överallt i Minnet.":
    "One click per new name variant, then it is recognised everywhere in Memory.",
  "Namnen räknas nu som samma kolumn.":
    "The names now count as the same column.",
  "Rader, kolumner och verktyg du bett verktyget komma ihåg.":
    "Rows, columns and tools you asked the tool to remember.",
  "+ Ny regel":
    "+ New rule",
  "Avstängt: inget föreslås och inget lärs in. Reglerna finns kvar.":
    "Off: nothing is suggested and nothing is learned. The rules stay.",
  "Egen kolumn":
    "Own column",
  "Gör du något i en fil som du vill ha gjort nästa gång också, tryck Kom ihåg? i notisen. Det som matchar står sedan under Städa.":
    "When you do something in a file that you want done next time too, press Remember? in the notice. Whatever matches then shows under Clean.",
  "Ihop":
    "Together",
  "Inga regler än. Ta bort en rad eller kolumn, flytta en kolumn, byt namn på en kolumn eller kör ett verktyg, och tryck Kom ihåg? i notisen. Eller lägg till en regel här.":
    "No rules yet. Delete a row or column, move a column, rename a column or run a tool, and press Remember? in the notice. Or add a rule here.",
  "Kolumn som ska bort":
    "Column to remove",
  "Kolumnens plats":
    "Column position",
  "Kom ihåg verktyget":
    "Remember the tool",
  "Kom ihåg {0} verktyg":
    "Remember {0} tools",
  "Körs automatiskt när filen öppnas.":
    "Runs automatically when the file opens.",
  "Körs så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.":
    "Runs as soon as a file with the column opens. The notice says what was done, and Undo takes it back.",
  "Ligger nu i Minnet och föreslås under Städa.":
    "Now in Memory, suggested under Clean.",
  "Ligger nu i Minnet och körs automatiskt i nästa fil.":
    "Now in Memory, runs automatically in the next file.",
  "Med Minnet på kan CSV-verkstan komma ihåg verktyget du just körde, och köra det igen i nästa fil som har kolumnen: automatiskt, eller som förslag under Städa.":
    "With Memory on, CSV-verkstan can remember the tool you just ran and run it again in the next file that has the column: automatically, or as a suggestion under Clean.",
  "Minnet gjorde automatiskt":
    "Memory did automatically",
  "Namn":
    "Name",
  "När":
    "When",
  "Nästa fil som har kolumnen får samma behandling.":
    "The next file that has the column gets the same treatment.",
  "Rad som ska bort":
    "Row to remove",
  "Skriv över":
    "Overwrite",
  "Står som ett förkryssat kort i Städa. Inget ändras förrän du trycker Städa.":
    "Shows as a ticked card under Clean. Nothing changes until you press Clean.",
  "Ta bort rader där":
    "Remove rows where",
  "Verktyg ur Minnet.":
    "Tool from Memory.",
  "automatiskt":
    "automatic",
  "eller":
    "or",
  "föreslås":
    "suggested",
  "ska ligga intill varandra":
    "should sit next to each other",
  "ska ligga på plats {0}":
    "should sit at position {0}",
  "verktyg":
    "tools",
  "{0} verktyg":
    "{0} tools",
  "är samma kolumn":
    "are the same column",
  "Föreslå under Städa":
    "Suggest under Clean",
  "Gör det automatiskt":
    "Do it automatically",
  "Gjordes automatiskt när filen öppnades.":
    "Was done automatically when the file opened.",
  "1 regel":
    "1 rule",
  "Aktivt minne":
    "Active memory",
  "Den öppna filen har ingen sådan kolumn just nu.":
    "The open file has no such column right now.",
  "Den öppna filen stämmer inte: bara {0} % av namnen finns.":
    "The open file does not match: only {0} % of the names are present.",
  "Den öppna filen stämmer: {0} % av namnen finns.":
    "The open file matches: {0} % of the names are present.",
  "Eller ett annat namn":
    "Or another name",
  "En viss kolumn":
    "One specific column",
  "I den öppna filen: {0}.":
    "In the open file: {0}.",
  "Innehållet ska likna provet":
    "The content should resemble the sample",
  "Kolumner i {0}":
    "Columns in {0}",
  "Kolumnnamnen i den öppna filen sparas som fingeravtryck. Nästa fil ska ha minst åtta av tio av dem.":
    "The column names of the open file are saved as a fingerprint. The next file must have at least eight out of ten of them.",
  "Med flera datumkolumner får var och en sin egen: kolumnens namn följt av det här.":
    "With several date columns each gets its own: the column name followed by this.",
  "Minnet {0} är borttaget.":
    "The memory {0} was removed.",
  "Minst {0} % av de {1} kolumnnamnen från filen den togs bort i ska finnas med. En kolumn som heter Namn finns överallt; åtta av tio namn pekar ut en bestämd export.":
    "At least {0} % of the {1} column names from the file it was removed in must be present. A column called Name exists everywhere; eight out of ten names identify a specific export.",
  "Namn på det nya minnet":
    "Name of the new memory",
  "Namn på det nya minnet, till exempel AD-export":
    "Name of the new memory, for example AD export",
  "Nytt minne, till exempel för en annan sorts fil":
    "New memory, for example for another kind of file",
  "Nytt minne: {0}. Tomt tills du lägger in regler.":
    "New memory: {0}. Empty until you add rules.",
  "Nytt…":
    "New…",
  "Provet tas från varje ikryssad kolumn: typen och upp till femtio värden.":
    "The sample is taken from each ticked column: the type and up to fifty values.",
  "Samma sorts fil":
    "Same kind of file",
  "Skapa":
    "Create",
  "Städning":
    "Cleaning",
  "Ta bort det här minnet":
    "Remove this memory",
  "Utökad kontroll":
    "Extended check",
  "Varje kolumn som verktyget känner igen som den typen, i varje fil.":
    "Every column the tool recognises as that type, in every file.",
  "eller skriv ett namn":
    "or type a name",
  "samma sorts fil":
    "same kind of file",
  "tomt än så länge":
    "empty so far",
  "{0} regler":
    "{0} rules",
  "alla datumkolumner":
    "all date columns",
  "alla talkolumner":
    "all number columns",
  "alla textkolumner":
    "all text columns",
  "alla e-postkolumner":
    "all email columns",
  "alla kolumner":
    "all columns",
  "+ Ett namn till":
    "+ One more name",
  "Fingeravtrycket":
    "The fingerprint",
  "Finns inte i den öppna filen":
    "Not in the open file",
  "Klicka på en kolumnrubrik i tabellen så fylls namnet i, eller på en cell så fylls kolumn och värde i.":
    "Click a column header in the table to fill in the name, or a cell to fill in column and value.",
  "Klicka på en kolumnrubrik i tabellen så fylls namnet i.":
    "Click a column header in the table to fill in the name.",
  "Kopia av {0}: {1}. Samma regler, ändra fritt.":
    "Copy of {0}: {1}. Same rules, change freely.",
  "Kopiera det här minnet till ett nytt, med samma regler":
    "Copy this memory to a new one with the same rules",
  "Namn på kopian, annars {0}":
    "Name of the copy, otherwise {0}",
  "Namnet i en fil, t.ex. username":
    "The name in one file, e.g. username",
  "Samma kolumn heter ofta olika i olika filer: username i en, Användarnamn i nästa, SamAccountName i AD. Skriv namnen här, så räknar Minnet dem som en och samma kolumn i alla regler: rader, kolumner, platser och verktyg. Rubriken i filen ändras inte; ska den det, välj Byt namn på kolumn.":
    "The same column is often named differently in different files: username in one, Användarnamn in the next, SamAccountName in AD. Write the names here and Memory treats them as one and the same column in every rule: rows, columns, positions and tools. The header in the file is not changed; if it should be, choose Rename column instead.",
  "Samma kolumn i en annan fil, t.ex. SamAccountName":
    "The same column in another file, e.g. SamAccountName",
  "Samma kolumn, olika namn":
    "Same column, different names",
  "Känns igen när":
    "Recognised when",
  "Kör nu i filen":
    "Run now in the file",
  "Kör regeln som den står i den öppna filen, utan att spara den. Går att ångra.":
    "Run the rule as it stands in the open file, without saving it. Can be undone.",
  "Kört i {0}":
    "Run in {0}",
  "Rad {0}":
    "Row {0}",
  "Raden känns igen när alla värdena står under sin kolumn på samma rad.":
    "The row is recognised when all the values are under their column on the same row.",
  "Raden räknas som samma bara när alla de ikryssade värdena står på en och samma rad. Skiftläge och blanksteg spelar ingen roll.":
    "The row counts as the same only when all the ticked values are on one and the same row. Case and whitespace do not matter.",
  "Regeln träffade inget i den här filen.":
    "The rule matched nothing in this file.",
  "{0} ifyllda av {1}":
    "{0} filled of {1}",
  "Något av värdena":
    "Any of the values",
  "Alla på samma rad":
    "All on the same row",
  "Dölj provet":
    "Hide the sample",
  "En kolumn räknas som lik när typen passar och minst en tiondel av dess olika värden finns här. Värdena jämförs utan skiftläge och extra blanksteg.":
    "A column counts as similar when the type fits and at least a tenth of its distinct values are here. Values are compared without case and extra whitespace.",
  "Lägg till":
    "Add",
  "Lägg till ett kolumnnamn…":
    "Add a column name…",
  "Lägg till ett värde…":
    "Add a value…",
  "Ta om från {0}":
    "Retake from {0}",
  "Ta om provet från {0} i {1}":
    "Retake the sample from {0} in {1}",
  "Tomt.":
    "Empty.",
  "Visa och ändra provet ({0} värden)":
    "Show and edit the sample ({0} values)",
  "Värdena i provet":
    "Values in the sample",
  "Den sorteringen låg redan i Minnet.":
    "That sort was already in Memory.",
  "Det filtret låg redan i Minnet.":
    "That filter was already in Memory.",
  "Filtret ligger nu i Minnet.":
    "The filter is now in Memory.",
  "Namn, till exempel Bara aktiva":
    "Name, for example Active only",
  "Namn, till exempel Efternamn A–Ö":
    "Name, for example Surname A–Z",
  "Någon av kolumnerna finns inte i den här filen.":
    "One of the columns is not in this file.",
  "Slå av":
    "Turn off",
  "Slå på":
    "Turn on",
  "Sortering":
    "Sort",
  "Sorteringen ligger nu i Minnet.":
    "The sort is now in Memory.",
  "Spara filtret i Minnet…":
    "Save the filter in Memory…",
  "Spara sorteringen i Minnet…":
    "Save the sort in Memory…",
  "Sparas i det aktiva minnet, med kolumnernas namn, och går att slå på i nästa fil med samma kolumner. Tas bort i Minnet.":
    "Saved in the active memory with the column names, ready to turn on in the next file with the same columns. Removed in Memory.",
  "inte":
    "not",
  "kolumn saknas i filen":
    "column missing in the file",
  "Ändras i Sortera- eller Filter-panelen: spara om den där och ta bort den här.":
    "Changed in the Sort or Filter panel: save it again there and remove this one.",
  "Snabbval":
    "Quick picks",
  "Alla markerade kolumner tas bort. Går att ångra.":
    "All selected columns are removed. Can be undone.",
  "De finns kvar och går att visa igen i Översikt.":
    "They stay and can be shown again in Overview.",
  "Dölj kolumnerna":
    "Hide the columns",
  "Klicka på en rubrik för en kolumn i taget. Skift-klick på en rubrik till utökar markeringen.":
    "Click a header for one column at a time. Shift-click another header to extend the selection.",
  "Med alla på en gång":
    "With all at once",
  "Skriv om värdena i alla":
    "Rewrite the values in all",
  "Ta bort kolumnerna":
    "Remove the columns",
  "Verktygen för kolumnen du står i. Markera flera kolumner (skift-klick på rubrikerna) för att slå ihop eller ta bort dem.":
    "Tools for the column you are in. Select several columns (shift-click the headers) to merge or remove them.",
  "{0} togs bort.":
    "{0} removed.",
  "Kryssa i två filer, eller ctrl-klicka dem, för att jämföra eller lägga ihop dem.":
    "Tick two files, or ctrl-click them, to compare or combine them.",
  "{0} filer valda":
    "{0} files selected",
  "Klicka för att visa filen. Ctrl-klick väljer flera, dubbelklick byter namn.":
    "Click to show the file. Ctrl-click selects several, double-click renames.",
  "Kryssa i två filer, eller ctrl-klicka dem, för att hämta kolumner, jämföra eller lägga ihop dem":
    "Tick two files, or ctrl-click them, to fetch columns, compare or combine them",
  "Typ: {0}. Klicka för att välja en annan. Värden skrivs aldrig om.":
    "Type: {0}. Click to pick another. Values are never rewritten.",
  "Visa raderna":
    "Show the rows",
  "Minnet gjorde automatiskt i {0}":
    "The Memory did automatically in {0}",
  "Filtret visar raderna ur Minnet. Töm det i Filter-panelen när du är klar.":
    "The filter shows the rows from the Memory. Clear it in the Filter panel when done.",
  "Verktyg för de {0} kolumnerna…":
    "Tools for the {0} columns…",
  "Alla kolumner på en sida: typ, tomma celler, vanligaste värden och diagram.":
    "All columns on one page: type, empty cells, most common values and charts.",
  "Dolda kolumner": "Hidden columns",
  "Kolumnerna du dolt. Visa en i taget eller alla på en gång.":
    "The columns you have hidden. Show one at a time or all at once.",
  "Visa alla {0} dolda kolumner": "Show all {0} hidden columns",
  "(namnlös)": "(unnamed)",
  "{0} är dold. Klicka för att visa den igen.": "{0} is hidden. Click to show it again.",
  "Dubbletter:": "Duplicates:",
  "Klicka för att ändra vad som räknas som lika.": "Click to change what counts as equal.",
  "Slå av dubblettvyn": "Turn off the duplicate view",
  "Slå av filtret": "Turn off the filter",
  "Inga dubbletter med den här nyckeln. Dubblettvyn visar bara dubbletterna, så tabellen blir tom.":
    "No duplicates with this key. The duplicate view shows only the duplicates, so the table is empty.",
  "Filtret döljer alla rader.": "The filter hides every row.",
  "Sökningen träffar ingen rad.": "The search matches no row.",
  "Rensa sökningen": "Clear the search",
  "Visa dolda kolumner ({0})":
    "Show hidden columns ({0})",

  // Minnet: namnbyten
  "Byt namn på kolumn":
    "Rename column",
  "1 namnbyte":
    "1 rename",
  "{0} namnbyten":
    "{0} renames",
  "namnbyte":
    "rename",
  "{0} ska heta {1}":
    "{0} should be called {1}",
  "Byts automatiskt när filen öppnas.":
    "Renamed automatically when the file opens.",
  "Namnbyte ur Minnet.":
    "Rename from Memory.",
  "Bytte namn ur Minnet: {0} → {1}":
    "Renamed from Memory: {0} → {1}",
  "Kolumnen heter nu ”{0}”.":
    "The column is now called ”{0}”.",
  "Kom ihåg namnbytet":
    "Remember the rename",
  "Nästa fil som har kolumnen får det nya namnet.":
    "The next file that has the column gets the new name.",
  "Med Minnet på kan CSV-verkstan komma ihåg att ”{0}” ska heta ”{1}”, och byta namnet i nästa fil som har kolumnen: automatiskt, eller som förslag under Städa.":
    "With Memory on, CSV-verkstan can remember that ”{0}” should be called ”{1}”, and rename it in the next file that has the column: automatically, or as a suggestion under Clean.",
  "Ligger nu i Minnet och byts automatiskt i nästa fil.":
    "Now in Memory, renamed automatically in the next file.",
  "Byts så fort en fil med kolumnen öppnas. Notisen säger vad som gjordes, och Ångra tar tillbaka det.":
    "Renamed as soon as a file with the column opens. The notice says what was done, and Undo takes it back.",
  "Det gamla och det nya namnet räknas sedan som samma kolumn i alla regler i Minnet.":
    "The old and the new name then count as the same column in every rule in Memory.",
  "Kolumnen byter namn i varje fil den dyker upp i: Users blir Användare. Vill du bara att Minnet ska känna igen kolumnen under båda namnen, utan att ändra något, välj Samma kolumn, olika namn i stället.":
    "The column is renamed in every file it appears in: Users becomes Användare. If you only want Memory to recognise the column under both names, without changing anything, choose Same column, different names instead.",
  "Heter":
    "Called",
  "Ska heta":
    "Should be called",
  "Namnet i filen":
    "The name in the file",
  "Namnet i filen, t.ex. Users":
    "The name in the file, e.g. Users",
  "Eller det här namnet":
    "Or this name",
  "Det nya namnet":
    "The new name",
  "Det nya namnet, t.ex. Användare":
    "The new name, e.g. Användare",
  "Den öppna filen har redan en kolumn som heter {0}: inget byts där.":
    "The open file already has a column called {0}: nothing is renamed there.",
  "I den öppna filen: {0} byter namn.":
    "In the open file: {0} is renamed.",
  "Den öppna filen har ingen kolumn med det namnet just nu.":
    "The open file has no column with that name right now.",
  "Dölj de {0} kolumnerna":
    "Hide the {0} columns",
  "Ta bort de {0} kolumnerna":
    "Delete the {0} columns",
  "Den här raden stannar när dubbletterna tas bort.":
    "This row stays when the duplicates are removed.",
  "Låt den här raden stanna i stället.":
    "Let this row stay instead.",
  "(namnlös kolumn)":
    "(unnamed column)",
  "dold":
    "hidden",
  "med BOM":
    "with BOM",
  "Alla rader visas redan.":
    "All rows are already shown.",
  "Det finns inga rader att ta bort.":
    "There are no rows to delete.",
  "Flyttade kolumnen {0}":
    "Moved the column {0}",
  "Dolde kolumnen {0}":
    "Hid the column {0}",
  "Visade kolumnen {0}":
    "Showed the column {0}",
  "Infogade kolumnen {0}":
    "Inserted the column {0}",
  "Tog bort kolumnen {0}":
    "Deleted the column {0}",
  "Bytte namn: {0} → {1}":
    "Renamed: {0} → {1}",
  "Duplicerade kolumnen {0}":
    "Duplicated the column {0}",
  "Satte typ på {0}: {1}":
    "Set the type of {0}: {1}",
}
