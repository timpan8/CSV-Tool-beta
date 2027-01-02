/**
 * Flerfilsvyerna: Slå ihop, verkstaden, Kombinera, aliaskartan, jämförelsebänken och restlistan.
 *
 * Nyckeln är den svenska texten — se `sprak.ts`. En mening som saknas här
 * står kvar på svenska i gränssnittet.
 */
export const FLERFIL: Record<string, string> = {
  /* ---------- Jämför två tabeller ---------- */
  'Jämför två tabeller': 'Compare two tables',
  Vänster: 'Left',
  Höger: 'Right',
  'Byt håll: vänster blir höger.': 'Swap sides: left becomes right.',
  'Så jämförs raderna': 'How the rows are compared',
  'Rad mot rad': 'Row by row',
  'Finns någonstans': 'Exists anywhere',
  'Rad 1 mot rad 1, rad 2 mot rad 2 — i den ordning du ser raderna. Sortera båda flikarna på samma sak först, så möts rätt rader.':
    'Row 1 against row 1, row 2 against row 2 — in the order you see the rows. Sort both tabs on the same thing first, and the right rows meet.',
  'Varje värde i vänsterkolumnen letas upp var som helst i högerkolumnen, och tvärtom. Att det finns räcker; antalet visas.':
    'Every value in the left column is looked up anywhere in the right column, and the other way round. Existing is enough; the count is shown.',
  'Kolumner att jämföra': 'Columns to compare',
  'Inga kolumnpar valda. Lägg till minst ett.': 'No column pairs chosen. Add at least one.',
  '＋ Lägg till par': '＋ Add a pair',
  'Så visas svaret': 'How the answer is shown',
  'Färga cellerna': 'Colour the cells',
  'skiljer sig — röd': 'differs — red',
  'saknas — orange': 'missing — orange',
  'lika — grön': 'equal — green',
  'Resultatkolumn per par': 'A result column per pair',
  'I vänsterfliken': 'In the left tab',
  'I båda': 'In both',
  'Två par färgar samma kolumn — det sista paret vinner.': 'Two pairs colour the same column — the last pair wins.',
  jämförs: 'compared',
  Skillnaderna: 'The differences',
  'Bara skillnader': 'Only differences',
  'Välj ett kolumnpar, så visas skillnaderna här.': 'Choose a column pair, and the differences appear here.',
  'Inga skillnader.': 'No differences.',
  Rad: 'Row',
  Utfall: 'Outcome',
  'ingen rad': 'no row',
  'finns inte': 'does not exist',
  'finns {0} gånger': 'exists {0} times',
  'och {0} till': 'and {0} more',
  '{0} lika': '{0} equal',
  '{0} skiljer sig': '{0} differ',
  '{0} saknas': '{0} missing',
  '{0} båda tomma': '{0} both empty',
  '{0} tomma': '{0} empty',
  'Ingenting ändras förrän du trycker Jämför. Svaret skrivs i flikarna du valt, och Ctrl+Z tar tillbaka det där.':
    'Nothing changes until you press Compare. The answer is written into the tabs you chose, and Ctrl+Z takes it back there.',
  Jämför: 'Compare',
  'Välj minst ett kolumnpar och ett sätt att visa svaret.': 'Choose at least one column pair and one way to show the answer.',
  'Jämförelse {0} ↔ {1}': 'Comparison {0} ↔ {1}',
  'Jämförde {0}': 'Compared {0}',
  'Färgade jämförelsen i {0}': 'Coloured the comparison in {0}',
  '{0} lika, {1} skiljer sig, {2} saknas.': '{0} equal, {1} differ, {2} missing.',
  'Inget skrevs — inget att färga eller ingen kolumn vald.': 'Nothing was written — nothing to colour, or no column chosen.',
  'Öppna en fil först': 'Open a file first',
  'Jämförelsen behöver minst en öppen flik — två för att ställa filer mot varandra, eller en för att ställa två kolumner i samma fil mot varandra.':
    'The comparison needs at least one open tab — two to set files against each other, or one to set two columns in the same file against each other.',

  /* ---------- Restlistan ---------- */
  'filens ordning': 'the order of the file',
  'Inget kvar att beta av.': 'Nothing left to work through.',
  'Alla rader hittade en partner.': 'Every row found a partner.',
  saknades: 'was missing',
  tomt: 'empty',
  'tom nyckel': 'empty key',
  'flera träffar': 'several matches',
  'Skriv av raden — den försvinner ur listan, men resultatet blir detsamma':
    'Write the row off — it disappears from the list, but the result stays the same',
  'Skriv av rad {0}': 'Write off row {0}',
  'Visar {0} av {1}. Kör en ny runda på en annan kolumn för att korta listan.':
    'Showing {0} of {1}. Run another round on a different column to shorten the list.',
  '{0} avskrivna': '{0} written off',


  /* ---------- Förslagslistan (luddig likhet) ---------- */
  'Luddig likhet är avstängd för talkolumner. 10021 och 10024 liknar varandra som text, men är olika kunder — och ett förslag som ser rimligt ut är farligare än inget förslag.':
    'Fuzzy similarity is switched off for number columns. 10021 and 10024 look alike as text, but they are different customers — and a suggestion that looks reasonable is more dangerous than no suggestion.',
  'Restlistorna har {0} och {1} rader. Verkstaden är gjord för tiotal eller hundratal — så många rader betyder nästan alltid att grundmatchningen behöver ett annat kolumnpar först.':
    'The leftover lists hold {0} and {1} rows. The workbench is made for tens or hundreds — that many rows nearly always means the base matching needs a different column pair first.',
  'Värdena i de här kolumnerna är för korta för att jämföras luddigt. Tre tecken som liknar varandra är brus.':
    'The values in these columns are too short to compare fuzzily. Three characters that resemble each other are noise.',
  'Inga rader liknar varandra tillräckligt. Prova en annan kolumn.':
    'No rows resemble each other closely enough. Try a different column.',
  'Liknande rader ({0})': 'Similar rows ({0})',
  'Raderna är varandras bästa träff': 'The rows are each other’s best match',
  'bästa åt båda håll': 'best both ways',
  'Dice över teckentrigram': 'Dice over character trigrams',
  'stavning {0}': 'spelling {0}',
  'Dice över ordmängderna — fångar omkastad ordföljd':
    'Dice over the word sets — catches a swapped word order',
  'orden {0}': 'words {0}',
  Godkänn: 'Accept',
  Nej: 'No',
  'Listan kortades av vid taket. Kör en runda på en annan kolumn för att korta ner den först.':
    'The list was cut off at the cap. Run a round on a different column to shorten it first.',
  'rad {0}': 'row {0}',


  /* ---------- Jämförelsebänken ---------- */
  'Markera en rad i någon av listorna, så visas dess fält här. Med en rad vald i vardera listan ställs de mot varandra.':
    'Select a row in either list and its fields show up here. With a row selected in each list, they are put side by side.',
  'ingen rad vald': 'no row selected',
  nyckel: 'key',
  gissad: 'guessed',
  'Kopplad på rubriknamnet, inte av matchningen.':
    'Linked on the heading name, not by the matching.',
  'tom nyckel — kan aldrig matcha': 'empty key — can never match',
  'skiljer sig': 'differ',
  vänsterfilen: 'the left file',
  högerfilen: 'the right file',
  'Klicka för att rätta värdet i källfilen': 'Click to correct the value in the source file',


  /* ---------- Aliaskartan ---------- */
  Målkolumn: 'Target column',
  'Värde för de filer som inte ger något.': 'Value for the files that give nothing.',
  Standard: 'Default',
  Med: 'In',
  'Namn på målkolumn {0}': 'Name of target column {0}',
  'Samma spalt som en annan målkolumn: {0}': 'Same column as another target column: {0}',
  'Samma spalt som…': 'Same column as…',
  't.ex. {0}': 'e.g. {0}',
  'Dela upp {0} igen': 'Split {0} apart again',
  'Dela upp igen': 'Split apart again',
  'finns i {0} av {1}': 'present in {0} of {1}',
  '{0} rader blir tomma': '{0} rows come out empty',
  '{0} rader fylls med {1}': '{0} rows are filled with {1}',
  'Blir tom i hela resultatet': 'Comes out empty in the whole result',
  'alla tomma': 'all empty',
  'Standardvärde för {0}': 'Default value for {0}',
  'Fyller bara de filer som inte ger något. Celler som finns men är tomma rörs inte.':
    'Only fills the files that give nothing. Cells that exist but are empty are left alone.',
  'Alla filer ger något — inget att fylla i.': 'Every file gives something — nothing to fill in.',
  'Ta med': 'Include',
  'Ta med {0}': 'Include {0}',
  'Hoppa över': 'Skip',
  'Fråga igen om {0}': 'Ask again about {0}',
  'Fråga igen': 'Ask again',
  'Målkolumn som hör till samma spalt': 'Target column that belongs in the same column',
  'Samma spalt': 'Same column',
  'fil har': 'file has',
  'filer har': 'files have',
  '{0} {1} båda kolumnerna. Där ryms bara en, så resten står kvar som en egen rad att besluta om.':
    '{0} {1} both columns. Only one fits there, so the rest stay as a row of their own to decide on.',
  raden: 'the row',
  'Värdena flyttas hit och {0} tas bort.': 'The values move here and {0} is removed.',


  /* ---------- Verkstaden ---------- */
  'kvar att titta på': 'left to look at',
  'matchar flera rader och får därför inga värden':
    'match several rows and therefore get no values',
  'matchar flera rader — regeln valde åt dig': 'match several rows — the rule chose for you',
  'par gjorda här': 'pairs made here',
  'En kolumn som matchningen bygger på finns inte längre. Varje rad ser därför ut att sakna partner. Stäng verkstaden och ställ in matchningen på nytt.':
    'A column the matching is built on no longer exists. Every row therefore looks like it has no partner. Close the workbench and set the matching up again.',
  'Kvar i stommen (vänsterfilen)': 'Left in the base (the left file)',
  'Kvar i högerfilen': 'Left in the right file',
  Arbetsbänk: 'Workbench',
  'Raden matchar redan flera rader och behöver ett val bland sina träffar — ett par till hade gjort den mer tvetydig, inte mindre.':
    'The row already matches several rows and needs a choice among its matches — one more pair would have made it more ambiguous, not less.',
  'Markera en rad i varje lista först.': 'Select a row in each list first.',
  'Para ihop': 'Pair up',
  '{0} % lika': '{0} % alike',
  'för hand': 'by hand',
  'runda {0}': 'round {0}',
  'Par gjorda här': 'Pairs made here',
  'Ta bort paret': 'Remove the pair',
  'Skriv av allt som är kvar': 'Write off everything that is left',
  'Att skriva av en rad tar bort den ur listan — inget annat. Rader ur {0} utan partner följer ändå med i resultatet, med tomma celler.':
    'Writing a row off removes it from the list — nothing else. Rows from {0} without a partner still come along in the result, with empty cells.',
  'Omgång {0} ligger i en egen flik. En ny körning skapar en till — den gamla rörs aldrig.':
    'Round {0} sits in a tab of its own. A new run creates another — the old one is never touched.',
  'Arbetet ligger kvar när du stänger. Du hittar tillbaka via ⟡ på fliken eller Fortsätt i statusraden.':
    'Your work stays when you close. Find your way back via ⟡ on the tab or Continue in the status bar',
  'Skriver de kvarvarande raderna ur vardera filen som var sin CSV.':
    'Writes the remaining rows from each file as a CSV of its own.',
  'Exportera restlistorna': 'Export the leftover lists',
  'Paren, avvisningarna och avskrivningarna finns bara här och går inte att ångra.':
    'The pairs, rejections and write-offs exist only here and cannot be undone.',
  'Kasta arbetet i verkstaden?': 'Throw away the work in the workbench?',
  '{0} beslut försvinner och går inte att ångra.': '{0} decisions disappear and cannot be undone.',
  'Börja om sammanslagningen?': 'Start the merge over?',
  'Den påbörjade sammanslagningen {0} ↔ {1} har {2} beslut som inte finns någon annanstans.':
    'The merge in progress {0} ↔ {1} has {2} decisions that exist nowhere else.',
  'Kasta arbetet': 'Throw the work away',
  'Slå ihop igen': 'Merge again',
  ' — kvar': ' — leftovers',
  'Kolumn i vänsterfilen': 'Column in the left file',
  'Kolumn i högerfilen': 'Column in the right file',
  'Så här jämförs värdena': 'How the values are compared',
  Luddig: 'Fuzzy',
  'Letar efter rader som liknar varandra. Ger förslag att godkänna, inte färdiga par — en gissning som ser rimlig ut är farligare än ingen gissning.':
    'Looks for rows that resemble each other. Gives suggestions to accept, not finished pairs — a guess that looks reasonable is more dangerous than no guess.',
  'Visa liknande rader': 'Show similar rows',
  'Kör runda': 'Run a round',
  '({0} körda)': '({0} run)',
  'inga kolumnpar': 'no column pairs',


  /* ---------- Slå ihop filer ---------- */
  'Slå ihop filer': 'Merge files',
  'Öppna filen du vill slå ihop med': 'Open the file you want to merge with',
  'Öppna de två filer du vill slå ihop': 'Open the two files you want to merge',
  '{0} är redan öppen. Släpp den andra här, eller välj den nedan — den blir en egen flik.':
    '{0} is already open. Drop the other one here, or choose it below — it becomes a tab of its own.',
  'Släpp dem här, eller välj dem nedan. Varje fil blir en egen flik.':
    'Drop them here, or choose them below. Each file becomes a tab of its own.',
  'Filerna blir egna flikar och rörs inte av det här.':
    'The files become tabs of their own and are not touched by this.',
  'Byt håll: den andra filen blir stommen.': 'Swap sides: the other file becomes the base.',
  'Rader hör ihop när de stämmer i': 'Rows belong together when they match in',
  'Vänsterkolumn i par {0}': 'Left column in pair {0}',
  'Högerkolumn i par {0}': 'Right column in pair {0}',
  'Ta bort kolumnparet': 'Remove the column pair',
  och: 'and',
  'Andra högerkolumnen': 'The second right column',
  'Välj kolumn…': 'Choose column…',
  'Jämförelse i par {0}': 'Comparison in pair {0}',
  'Inget kolumnpar hittar en enda gemensam rad. Alla kombinationer är provade, med tre jämförelser: vanlig, utan å ä ö och bara siffror.':
    'No column pair finds a single row in common. Every combination has been tried, with three comparisons: plain, without å ä ö, and digits only.',
  'Inga kolumnpar valda. Lägg till minst ett för att kunna matcha.':
    'No column pairs chosen. Add at least one to be able to match.',
  'Ett kolumnpar saknar sin andra högerkolumn': 'One column pair is missing its second right column',
  '{0} kolumnpar saknar sin andra högerkolumn':
    '{0} column pairs are missing their second right column',
  '. Matchningen kan inte köras förrän den är vald — utan den finns ingen nyckel att jämföra med.':
    '. The matching cannot run until it is chosen — without it there is no key to compare with.',
  'Inte en enda rad matchar.': 'Not a single row matches.',
  '{0} Antingen är det fel kolumnpar, eller så är värdena skrivna på olika sätt i de två filerna — prova en annan jämförelse, eller städa kolumnerna först.':
    '{0} Either it is the wrong column pair, or the values are written differently in the two files — try another comparison, or clean up the columns first.',
  'Bara {0} % av raderna matchar. Så låg andel beror oftast på fel kolumnpar eller på att värdena är skrivna på olika sätt — prova en annan jämförelse, eller städa kolumnerna först.':
    'Only {0} % of the rows match. A share that low usually comes down to the wrong column pair, or to values written in different ways — try another comparison, or clean up the columns first.',
  'När en rad matchar flera ({0} gör det)': 'When a row matches several ({0} do)',
  'Vilka rader som kommer med': 'Which rows come along',
  stommens: 'the base’s',
  '{0} ur {1} följer med sist, med tomma celler i {2} kolumner.':
    '{0} from {1} come along last, with empty cells in {2} columns.',
  'Kolumner att hämta': 'Columns to take',
  'den andra filen': 'the other file',
  'Nyckelkolumnen följer med automatiskt — annars går raderna som bara finns i {0} inte att känna igen.':
    'The key column comes along automatically — otherwise the rows that exist only in {0} cannot be recognised.',
  'Namnprefix på de hämtade kolumnerna': 'Name prefix on the columns taken',
  't.ex. {0} – ': 'e.g. {0} – ',
  'Resultatet blir en ny flik. Källfilerna rörs inte.':
    'The result becomes a new tab. The source files are not touched.',
  '{0} rader hittar ingen partner.': '{0} rows find no partner.',
  '{0} matchar flera och behöver ett val.': '{0} match several and need a choice.',
  'Välj minst ett kolumnpar först.': 'Choose at least one column pair first.',
  'Ingen rad blev över och ingen matchar flera — det finns inget att beta av.':
    'No row was left over and none match several — there is nothing to work through.',
  'Gå igenom raderna som inte matchade, och de som matchar flera, innan filerna slås ihop.':
    'Go through the rows that did not match, and the ones that match several, before the files are merged.',
  '{0} av {1}, valda ur hela filen': '{0} of {1}, picked from the whole file',
  'Så här paras de': 'How they pair up',
  'Välj ett kolumnpar, så visas de första paren här.':
    'Choose a column pair and the first pairs show up here.',
  '✕ ingen partner': '✕ no partner',
  '+{0} till': '+{0} more',
  '✕ ingen rad i {0}': '✕ no row in {0}',
  'Så här blir resultatet': 'How the result turns out',
  'Välj ett kolumnpar, så visas resultatet här.':
    'Choose a column pair and the result shows up here.',
  'Raden hittade ingen partner': 'The row found no partner',
  'Raden finns bara i den andra filen': 'The row exists only in the other file',
  'Öppna exempelparet': 'Open the example pair',

  'Slå ihop': 'Merge',
  'Beta av resten…': 'Work through the rest…',
  '{0} av {1}': '{0} of {1}',


  /* ---------- Kombinera filer ---------- */
  'Kombinera filer': 'Combine files',
  Kombinera: 'Combine',
  'Fyller {0} med data ur de valda filerna.': 'Fills {0} with data from the chosen files.',
  'Lägger filerna på varandra. Kolumner som betyder samma sak hamnar i samma spalt.':
    'Stacks the files. Columns that mean the same thing end up in the same place.',
  '{0} rader ur {1} filer': '{0} rows from {1} files',
  '{0} kolumner i resultatet': '{0} columns in the result',
  '{0} väntar på beslut': '{0} are waiting for a decision',
  '{0} blir tomma': '{0} come out empty',
  'Filer att hämta data ur': 'Files to take data from',
  'Filer att stapla': 'Files to stack',
  Målform: 'Target shape',
  'Filernas egna kolumner': 'The files’ own columns',
  '{0} som mall': '{0} as the template',
  'Öppna mallfil…': 'Open template file…',
  Exempelmall: 'Example template',
  'Mallens {0} är exempel och tas inte med i resultatet.':
    'The template’s {0} are examples and are not carried into the result.',
  'Mallen bestämmer kolumnerna, deras namn och deras ordning.':
    'The template decides the columns, their names and their order.',
  'En mall är en fil med bara rubriker. Den bestämmer resultatets form.':
    'A template is a file with headings only. It decides the shape of the result.',
  mall: 'template',
  '{0} visas': '{0} shown',
  'Rader att ta med': 'Rows to include',
  'Hela filen, i den ordning du sorterat den.': 'The whole file, in the order you sorted it.',
  'Bara de som visas nu': 'Only the ones shown now',
  'Följer filtret och sorteringen i varje flik.':
    'Follows the filter and the sorting in each tab.',
  'Kolumn med källfilens namn': 'Column with the source file’s name',
  'Radnumret börjar om för varje fil, så utan den går rad 12 ur två filer inte att skilja åt.':
    'The row number starts over for each file, so without it row 12 from two files cannot be told apart.',
  'Så här kopplas kolumnerna': 'How the columns are linked',
  '{0} finns bara i vissa av filerna. Tas de med blir de tomma för de andra; hoppas de över försvinner värden som fanns. Båda kan vara rätt — därför frågar verktyget i stället för att gissa.':
    '{0} exist in only some of the files. Included, they come out empty for the others; skipped, values that were there disappear. Either can be right — so the tool asks instead of guessing.',
  'Ta med alla': 'Include all',
  'Hoppa över alla': 'Skip all',
  'Välj minst en fil att stapla.': 'Choose at least one file to stack.',
  'Så här börjar resultatet': 'How the result begins',
  'Välj minst en fil, så visas resultatet här.':
    'Choose at least one file and the result shows up here.',
  'Inga kolumner är med i resultatet.': 'No columns are included in the result.',
  '{0} behöver ett beslut.': '{0} need a decision.',
  'Besluta om kolumnerna som bara finns i vissa filer först.':
    'Decide on the columns that exist in only some files first.',
  'ej beslutad': 'not decided',
  'Stod inte i filen': 'Was not in the file',

  '{0} ur {1}': '{0} from {1}',


  /* ---------- Kärnans matchningstabeller (`core/ops/match.ts`) ---------- */
  /*
   * Ritas av den delade `Val`-komponenten och av vyernas egna listor. Värdena
   * i Träff-kolumnen står *inte* här: de blir celler i resultatet och är
   * alltså data, inte etiketter.
   */
  Vanlig: 'Plain',
  'Struntar i versaler och extra blanksteg. Passar de flesta textkolumner.':
    'Ignores capitals and extra whitespace. Fits most text columns.',
  Teckenexakt: 'Character-exact',
  'Varje tecken måste stämma. Använd för id-kolumner där skiftläget betyder något.':
    'Every character has to match. Use it for id columns where the case means something.',
  'Utan å ä ö': 'Without å ä ö',
  'Struntar också i prickarna. Öberg matchar Oberg — men även För matchar For.':
    'Ignores the dots as well. Öberg matches Oberg — but För matches For too.',
  'Bara siffror': 'Digits only',
  'Allt utom siffror skalas bort. Passar telefonnummer och organisationsnummer.':
    'Everything but digits is stripped away. Fits phone numbers and company numbers.',
  'Ta den första': 'Take the first',
  'Första träffen i den andra filens ordning. Resten ignoreras.':
    'The first match in the other file’s order. The rest are ignored.',
  'En rad per träff': 'One row per match',
  'Raden upprepas, en gång för varje träff. Filen blir längre.':
    'The row is repeated, once per match. The file gets longer.',
  'Lämna tom': 'Leave empty',
  'Osäkra rader lämnas ofyllda och hamnar i restlistan för granskning.':
    'Uncertain rows are left unfilled and end up in the leftover list for review.',
  'Bara stommens rader': 'The base’s rows only',
  'Alla rader ur stommen följer med. Rader som bara finns i den andra filen hamnar i restlistan.':
    'Every row from the base comes along. Rows that exist only in the other file end up in the leftover list.',
  'Alla rader ur båda filerna': 'All rows from both files',
  'Ingenting faller bort. Rader som bara finns i den ena filen får tomma celler i den andras kolumner.':
    'Nothing is dropped. Rows that exist in only one file get empty cells in the other one’s columns.',


  /* ---------- Slå ihop i steg ---------- */
  'Vilka rader hör ihop':
    'Which rows belong together',
  'Vad ska hämtas':
    'What to fetch',
  'Resultat':
    'Result',
  'Stomme':
    'Base',
  'Hämtar ur':
    'Fetching from',
  'av':
    'of',
  'rader i {0} hittar sin rad i {1}':
    'rows in {0} find their row in {1}',
  'saknas i {0}':
    'missing in {0}',
  'finns bara i {0}':
    'only in {0}',
  'Regel':
    'Rule',
  'Lägg till ett par till':
    'Add another pair',
  'om samma person ska stämma på två sätt.':
    'if the same person must match in two ways.',
  'Andra par som provades':
    'Other pairs that were tried',
  'Använd det här paret i stället':
    'Use this pair instead',
  '{0} träffar':
    '{0} matches',
  'Hämta från {0}':
    'Fetch from {0}',
  'Alla':
    'All',
  'Inga':
    'None',
  '{0} ur {1} hittar ingen rad i stommen och kommer inte med.':
    '{0} from {1} find no row in the base and are left out.',
  'Valfritt. Bra när båda filerna har en kolumn med samma namn.':
    'Optional. Useful when both files have a column with the same name.',
  'Resultatet får {0}.':
    'The result gets {0}.',
  'Det blir en ny flik. Källfilerna rörs inte.':
    'It becomes a new tab. The source files are not touched.',
  '← Tillbaka':
    '← Back',
  'Välj ett kolumnpar som ger träffar först.':
    'Choose a column pair that gives matches first.',
  'Nästa: vad ska hämtas →':
    'Next: what to fetch →',
  'Nästa: se resultatet →':
    'Next: see the result →',

  /* ---------- Meningen överst ---------- */
  'Fler val':
    'More options',
  'mot':
    'against',
  'Byt håll':
    'Swap sides',
  'färgade celler':
    'coloured cells',
  'resultatkolumn':
    'result column',
  'ingenting':
    'nothing',
  'får uppgifter ur':
    'gets details from',
  'Jämförelse':
    'Comparison',
  'Vald åt dig: det par som ger flest träffar.':
    'Chosen for you: the pair with the most matches.',
  'Vald åt dig efter kolumnernas namn.':
    'Chosen for you from the column names.',
  'Vald åt dig efter namnen, och det matchar också bäst.':
    'Chosen for you from the names, and it also matches best.',
  'Andra par som provades ({0})':
    'Other pairs that were tried ({0})',

  /* ---------- Verkstaden och mallen ---------- */
  'rader i {0} har en partner':
    'rows in {0} have a partner',
  '{0} par gjorda här':
    '{0} pairs made here',
  'Prova en annan kolumn eller liknande rader':
    'Try another column or similar rows',
  'Ikryssade kolumner läggs till i stommen. Klicka för att välja bort eller lägga till.':
    'Ticked columns are added to the base file. Click to remove or add one.',
  'Nyckelkolumnen följer alltid med när raderna ur båda filerna tas med.':
    'The key column always comes along when rows from both files are included.',
  'Följer med. Klicka för att välja bort.':
    'Comes along. Click to leave it out.',
  'Följer inte med. Klicka för att lägga till.':
    'Left out. Click to add it.',
  'Ta hand om dem ›':
    'Deal with them ›',
  'Öppna verkstaden: para raderna för hand, skriv av dem eller exportera listan.':
    'Open the workshop: pair the rows by hand, write them off or export the list.',

  // Vart resultatet tar vägen (Resultatval)
  '{0} – jämförelse':
    '{0} – comparison',
  'I {0}':
    'In {0}',
  'I {0} och {1}':
    'In {0} and {1}',
  'Svaret skrivs i en kopia av {0}. Filerna rörs inte.':
    'The answer is written to a copy of {0}. The files are not touched.',
  '{0} skrivs om med alla raderna. Ctrl+Z tar tillbaka det.':
    '{0} is rewritten with all the rows. Ctrl+Z takes it back.',
  'Resultatet':
    'Result',
  'Ny fil':
    'New file',
  '{0} skrivs om med de nya kolumnerna. Ctrl+Z tar tillbaka det.':
    '{0} is rewritten with the new columns. Ctrl+Z takes it back.',

  // Dataprovet i steg 1 (Filprov)
  'Titta i filerna':
    'Look in the files',
  'Använd i regeln':
    'Use in the rule',
  'Klicka på en rubrik för att använda kolumnen i regeln.':
    'Click a heading to use that column in the rule.',
  'De första raderna ur båda, sida vid sida.':
    'The first rows of both, side by side.',
  'Ta med dem ändå, som egna rader sist': 'Bring them along anyway, as rows of their own at the end',
  'alla {0} som bara finns i den andra filen är med': 'all {0} that exist only in the other file are included',
  "Behöver ett beslut":
    "Needs a decision",
  "Beslutade":
    "Decided",
  "Den här målkolumnen betyder samma sak som en annan: lägg dem i samma spalt.":
    "This target column means the same as another: put them in the same column.",
  "Finns bara i vissa filer. Klicka på en rad för att ändra kopplingen.":
    "Only in some of the files. Click a row to change the mapping.",
  "Finns i alla filer":
    "In all files",
  "finns i alla":
    "in all",
  "Brickor per fil som du drar till rätt rad.":
    "Tiles per file that you drag to the right row.",
  "En fil med bara rubriker bestämmer kolumnerna, deras namn och ordning.":
    "A file with only headers decides the columns, their names and order.",
  "En mall":
    "A template",
  "En rad per kolumn, klicka för att ändra.":
    "One row per column, click to change.",
  "Filernas kolumner":
    "The files' columns",
  "Karta":
    "Map",
  "Kolumnerna kommer ur filerna; lika namn hamnar i samma spalt.":
    "The columns come from the files; equal names share a column.",
  "Lista":
    "List",
  "Resultatets form":
    "Shape of the result",
  "Samla flera listor i en, med eller utan mall":
    "Gather several lists into one, with or without a template",
  "Släpp här":
    "Drop here",
  "Visning":
    "View",
  "Allt är parat.":
    "Everything is paired.",
  "Dra en bricka hit, eller klicka bricka och sedan rad.":
    "Drag a tile here, or click a tile and then a row.",
  "Dra till raden den hör ihop med, eller klicka och välj rad.":
    "Drag to the row it belongs with, or click and pick a row.",
  "Fil {0} av {1}":
    "File {0} of {1}",
  "Huvudfil":
    "Main file",
  "Klart, visa kartan ›":
    "Done, show the map ›",
  "Klicka på raden brickan hör ihop med.":
    "Click the row the tile belongs with.",
  "Lossa":
    "Detach",
  "Lossa {0}":
    "Detach {0}",
  "Nästa fil ›":
    "Next file ›",
  "Para ihop en fil i taget mot huvudfilen.":
    "Pair one file at a time against the main file.",
  "Steg för steg":
    "Step by step",
  "Välj minst två filer att stapla.":
    "Pick at least two files to stack.",
  "{0} av {1} parade":
    "{0} of {1} paired",
  "‹ Föregående":
    "‹ Previous",
  "Dra till raden där kolumnen hör hemma, eller klicka och välj sedan rad.":
    "Drag to the row where the column belongs, or click and then pick a row.",
  "Lägg här":
    "Put here",
  "Varje rad blir en kolumn i resultatet. Dra en bricka (eller klicka den och sedan raden) till raden den hör ihop med; ligger det redan en bricka där byter de plats. Standardvärden finns i listan.":
    "Each row becomes a column in the result. Drag a tile (or click it and then the row) to the row it belongs with; if a tile is already there they swap. Default values are in the list.",
  "Hoppa över {0}":
    "Skip {0}",
  "Hoppa över: ta inte med kolumnen i resultatet":
    "Skip: leave the column out of the result",
  "Hoppas över":
    "Skipped",
  "Klicka på en rubrik för att välja den, sedan på en rubrik i huvudfilen.":
    "Click a header to pick it, then a header in the main file.",
  "Klicka på rubriken som hör ihop med den valda.":
    "Click the header that goes with the picked one.",
  "Lägg den valda här, under {0}":
    "Put the picked one here, under {0}",
  "Huvudfilens rader.":
    "The main file's rows.",
  "Ta med i resultatet igen":
    "Include in the result again",
  "Välj den här kolumnen":
    "Pick this column",
  "Så ser filerna ut":
    "This is what the files look like",
  "Ta med {0} igen":
    "Include {0} again",
  "Huvudfilens kolumner":
    "The main file's columns",
  "även i {0}":
    "also in {0}",
  "{0} kvar. Para mot huvudfilen, ✓ tar med som egen kolumn, ✕ hoppar över. Det som lämnas kvar tas inte med.":
    "{0} left. Pair against the main file, ✓ keeps it as its own column, ✕ skips. Whatever is left out is not included.",
  "Ta med som egen kolumn i resultatet":
    "Keep as its own column in the result",
  "Ta med {0} som egen kolumn":
    "Keep {0} as its own column",
  "Egna kolumner":
    "Own columns",
  "Klicka för att ångra: kolumnen blir oparad igen.":
    "Click to undo: the column becomes unpaired again.",
  "{0} bortvalda eller obeslutade visas inte.":
    "{0} skipped or undecided are hidden.",
  "Visa dem":
    "Show them",
  "Visa bara de valda":
    "Show only the chosen",
  "Hittade inget att para: inga kolumner med samma värden eller liknande namn.":
    "Found nothing to pair: no columns with the same values or similar names.",
  "Automatchade {0}: {1}":
    "Auto-matched {0}: {1}",
  "Parar det som är kvar mot lediga rader: samma värden först, liknande namn sedan. Går att lossa.":
    "Pairs what is left against free rows: same values first, similar names second. Can be detached.",
  "Automatcha":
    "Auto-match",
  "Välj kolumn ur {0}":
    "Pick a column from {0}",
  "Välj…":
    "Pick…",
  "Klicka eller dra hit till rutan.":
    "Click, or drag it to the slot.",
  "Sitter på raden {0}. Klicka för att flytta hit.":
    "Sits on the row {0}. Click to move it here.",
  "på {0}":
    "on {0}",
  "Kolumner i {0} för raden {1}":
    "Columns in {0} for the row {1}",
  "Lediga":
    "Free",
  "Redan på plats":
    "Already placed",
  "Filen har inga kolumner.":
    "The file has no columns.",
  "Klicka på rubriken som hör hemma på raden {0}.":
    "Click the heading that belongs on the row {0}.",
  "Här ligger raden {0} i den här filen.":
    "This is where the row {0} sits in this file.",
  "Lägg {0} på raden {1}":
    "Put {0} on the row {1}",
  "Ordning":
    "Order",
  "Filens ordning":
    "File order",
  "Parade först":
    "Paired first",
  "Bara parade":
    "Paired only",
  "Hoppa över alla huvudfilens kolumner som inte fått en bricka från den här filen.":
    "Skip every main-file column that has no tile from this file.",
  "Ta med de överhoppade kolumnerna igen.":
    "Include the skipped columns again.",
  "Hoppa över de {0} oparade":
    "Skip the {0} unpaired",
  "Ta med de {0} oparade igen":
    "Include the {0} unpaired again",
  "{0} oparade visas inte.":
    "{0} unpaired are hidden.",
  "Steg {0} av {1}":
    "Step {0} of {1}",
  "Det som blev över":
    "What was left over",
  "{0} att besluta":
    "{0} to decide",
  "Nästa: det som blev över ›":
    "Next: what was left over ›",
  "Inget blev över: allt i de andra filerna parades med huvudfilen.":
    "Nothing was left over: everything in the other files was paired with the main file.",
  "De här kolumnerna finns bara i de andra filerna och parades inte med något i huvudfilen. Tas de med blir de egna kolumner, tomma för filer som saknar dem. Det som lämnas obeslutat hoppas över.":
    "These columns exist only in the other files and were not paired with anything in the main file. Included, they become columns of their own, empty for files that lack them. Whatever is left undecided is skipped.",
  "{0} med · {1} hoppas över · {2} obeslutade":
    "{0} included · {1} skipped · {2} undecided",
  "Hämta kolumnerna":
    "Fetch the columns",
  "Lägg ihop raderna":
    "Combine the rows",
  "Vy":
    "View",
  "Ny vy":
    "New view",
  "Klassisk":
    "Classic",
  "Kolumner som jämförs":
    "Columns being compared",
  "Parar det som är kvar: samma värden först, liknande namn sedan.":
    "Pairs what is left: same values first, similar names second.",
  "{0} kvar":
    "{0} left",
  "T.ex. {0}":
    "E.g. {0}",
  "Välj kolumn i {0}":
    "Pick a column in {0}",
  "Alla kolumner är redan parade.":
    "All columns are already paired.",
  "Inga kolumnpar valda. Lägg till ett, eller låt Automatcha para.":
    "No column pairs chosen. Add one, or let Automatch pair.",
  "{0} kolumner i {1} och {2} i {3} är inte parade.":
    "{0} columns in {1} and {2} in {3} are not paired.",
  "I den ordning raderna visas. Sortera båda filerna lika först.":
    "In the order the rows are shown. Sort both files the same way first.",
  "Varje värde letas upp var som helst i den andra kolumnen.":
    "Each value is looked up anywhere in the other column.",
  "Resultatkolumn":
    "Result column",
  "Byt till en annan kolumn i {0}":
    "Switch to another column in {0}",
  "Ingen":
    "None",
  "Ja, bredvid":
    "Yes, next to it",
  "Klicka för att byta kolumn":
    "Click to change column",
  "Raderna möts":
    "Rows meet",
  "Skiljer sig (röd) och saknas (orange)":
    "Differs (red) and missing (orange)",
  "Bara skiljer sig (röd)":
    "Only differs (red)",
  "Bara saknas (orange)":
    "Only missing (orange)",
  "Även lika (grön)":
    "Equal too (green)",
  "Filerna rörs inte":
    "The files are not touched",
  "Skrivs in i filen, går att ångra":
    "Written into the file, can be undone",
  "Förhandsgranska":
    "Preview",
  "Förhandsgranskning":
    "Preview",
  "Se hela resultatet utan att något sparas.":
    "See the whole result without saving anything.",
  "‹ Tillbaka till inställningarna":
    "‹ Back to the settings",
  "Så blir resultatet":
    "This is what the result will be",
  "Inget är sparat. Det här är bara en titt.":
    "Nothing is saved. This is just a look.",
  "Det finns inget resultat att visa än.":
    "There is no result to show yet.",
  "‹ Tillbaka":
    "‹ Back",
  "Svaret skrivs i flikarna du valt, och Ctrl+Z tar tillbaka det där.":
    "The answer is written in the tabs you chose, and Ctrl+Z takes it back there.",
  "En av filerna i sammanslagningen stängdes, så verkstaden gick inte att hålla öppen. Arbetet är borta.":
    "One of the files in the merge was closed, so the workshop could not stay open. The work is gone.",
  "Rättade {0} i {1}.":
    "Corrected {0} in {1}.",
  "Rundan hittade inga nya par. Prova en annan kolumn eller en annan jämförelse.":
    "The round found no new pairs. Try another column or another comparison.",
  "Rundan parade ihop {0}.":
    "The round paired up {0}.",
  "{0} ligger kvar att beta av.":
    "{0} still left to work through.",
  "{0} kom med bara från {1}.":
    "{0} came along only from {1}.",
  "Källa":
    "Source",
  "— tomt —":
    "— empty —",

  // Uppdatera ur fil
  'Uppdatera ur fil': 'Update from file',
  'Skriv in nya värden från {0}': 'Write new values from {0}',
  'Rader i {0} som finns i {1} får de nya värdena; inget annat rörs.': 'Rows in {0} that exist in {1} get the new values; nothing else is touched.',
  'Uppdatera ur en annan fil…': 'Update from another file…',
  'Rader som finns i båda filerna får de nya värdena, matchat på en nyckel. Inget annat rörs.': 'Rows present in both files get the new values, matched on a key. Nothing else is touched.',
  'Öppna två filer först': 'Open two files first',
  'Den ena är listan du arbetar med, den andra har de nya värdena.': 'One is the list you work with, the other has the new values.',
  'Listan som uppdateras': 'The list being updated',
  'uppdateras ur': 'is updated from',
  'Filen med de nya värdena': 'The file with the new values',
  'Byt håll: listan blir uppdateringen.': 'Swap: the list becomes the update.',
  'Nyckel i listan, par {0}': 'Key in the list, pair {0}',
  'Nyckel i uppdateringen, par {0}': 'Key in the update, pair {0}',
  'Ingen nyckel vald. Lägg till ett kolumnpar som pekar ut samma rad i båda filerna.': 'No key chosen. Add a column pair that identifies the same row in both files.',
  '＋ Lägg till ett par till': '＋ Add another pair',
  'av {0} rader i listan hittar sin rad': 'of {0} rows in the list find their row',
  'saknas i uppdateringen och rörs inte': 'are missing from the update and are left alone',
  'finns bara i uppdateringen': 'exist only in the update',
  'matchar flera, den första tas': 'match several; the first is used',
  'med tom nyckel matchar aldrig': 'with an empty key never match',
  'Kolumner som uppdateras': 'Columns being updated',
  'Kolumn som skrivs, par {0}': 'Column written, pair {0}',
  'Kolumn som värdet hämtas ur, par {0}': 'Column the value is taken from, pair {0}',
  'ändras': 'change',
  'redan lika': 'already equal',
  'tomma hoppas över': 'empty, skipped',
  'Ingen kolumn vald. Välj vilken kolumn i listan som ska få värden ur uppdateringen.': 'No column chosen. Pick which column in the list should get values from the update.',
  '＋ Lägg till kolumn': '＋ Add column',
  'Ett tomt värde i uppdateringen tömmer cellen': 'An empty value in the update clears the cell',
  'Färga de ändrade cellerna gula': 'Colour the changed cells yellow',
  'Utan krysset lämnas cellen som den är när uppdateringen är tom: en tom cell i en export betyder oftare okänt än raderat.': 'Unticked, the cell is left as it is when the update is empty: an empty cell in an export more often means unknown than deleted.',
  'Rader som bara finns i uppdateringen ({0})': 'Rows found only in the update ({0})',
  'Rader som bara finns i uppdateringen': 'Rows found only in the update',
  'Lägg till sist i listan': 'Add at the end of the list',
  'De rörs inte. Vill du se dem efteråt: Hämta kolumner med "alla rader ur båda filerna".': 'They are left alone. To see them afterwards: Fetch columns with "all rows from both files".',
  'De läggs till sist med nyckeln och de uppdaterade kolumnerna ifyllda; resten lämnas tomt.': 'They are added at the end with the key and the updated columns filled in; the rest is left empty.',
  'Ändringarna': 'The changes',
  'Välj en nyckel först.': 'Choose a key first.',
  'Välj vilka kolumner som ska uppdateras.': 'Choose which columns to update.',
  'Ingenting skiljer sig: listan har redan de värden uppdateringen har.': 'Nothing differs: the list already has the values the update has.',
  'Nyckel': 'Key',
  'Värde nu': 'Value now',
  'Nytt värde': 'New value',
  '…och {0} till.': '…and {0} more.',
  'Ändringarna skrivs i en kopia av {0}. Filerna rörs inte.': 'The changes are written to a copy of {0}. The files are not touched.',
  'Ingenting ändras förrän du trycker Uppdatera. Ändringarna skrivs i {0}, och Ctrl+Z tar tillbaka allihop.': 'Nothing changes until you press Update. The changes are written to {0}, and Ctrl+Z takes them all back.',
  'Välj en nyckel och minst en kolumn som ger en ändring.': 'Choose a key and at least one column that gives a change.',
  'Uppdatera {0}': 'Update {0}',
  'Uppdatera {0} och lägg till {1}': 'Update {0} and add {1}',
  'Uppdaterade {0} i {1} ur {2}.': 'Updated {0} in {1} from {2}.',
  'Uppdaterade {0} i {1} och lade till {2} ur {3}.': 'Updated {0} in {1} and added {2} from {3}.',
  'Uppdaterade {0} ur {1}': 'Updated {0} from {1}',
  'Uppdaterade {0} och lade till {1} ur {2}': 'Updated {0} and added {1} from {2}',
  '{0} – uppdaterad': '{0} – updated',
}
