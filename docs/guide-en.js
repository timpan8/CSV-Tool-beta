/**
 * Användarguidens innehåll, på engelska.
 *
 * Samma text som `docs/USER-GUIDE.md`, men strukturerad: guiden vet
 * skillnaden på ett steg, en sak som är värt att veta, och ett före→efter.
 * Markdown kan bara skriva alla tre som stycken, och sidan kan därför ge dem
 * var sin form — numrerade steg, en egen lista under en tunn linje, två rutor
 * bredvid varandra — utan att någon behöver hålla formateringen i huvudet.
 *
 * Filen läses av `guide.html` som ett vanligt skript, inte som en modul: en
 * modul är korsursprung från `file://` och skulle göra sidan blank för den
 * som bara öppnar filen från disk.
 *
 * `tests/unit/guide.test.ts` vaktar att den här filen och den svenska
 * motsvarigheten har samma avsnitt, och att varje `img` finns i
 * `docs/bilder/en/`. Lägger du till ett avsnitt här ska det också finnas i
 * markdown-guiden — det är samma guide, inte två.
 *
 * Fälten:
 *   lead    — brödtext, med **fet**, `kod` och *kursiv*
 *   steps   — "How to", numrerade
 *   notes   — "Worth knowing", punkter
 *   legend  — numrerad förklaring som hör ihop med bildens siffror
 *   before  / after — två rutor med samma antal rader
 *   table   — { head, rows }
 *   kbd     — [tangent, vad den gör]
 *   warn    — röd ruta, för det som inte går att ångra
 *   img     — filnamn i docs/bilder/en/, cap är dess bildtext
 *   imgWidth — maxbredd i pixlar för smala bilder; utan den blir en liten
 *             dialogruta uppblåst till hela spaltbredden och ser suddig ut
 */
window.GUIDE_EN = {
  lang: 'en',
  title: 'User guide',
  tagline: 'CSV-verkstan, one tool at a time. Each section says what the tool does, how to run it and what is worth knowing — nothing more.',
  facts: [
    { k: 'Nothing leaves your computer', v: 'The file is opened in the browser and stays there. The page is not even allowed to make a network request.' },
    { k: 'Nothing changes quietly', v: 'Every tool shows counts and examples before it runs, and Ctrl+Z brings it back.' }
  ],
  ui: {
    search: 'Search the guide…',
    noHits: 'No matches',
    contents: 'Contents',
    steps: 'How to',
    notes: 'Worth knowing',
    top: 'Back to top',
    close: 'Close',
    zoom: 'Click to enlarge',
    prev: 'Previous',
    next: 'Next',
    inThisSection: 'In this section'
  },
  groups: [
    {
      id: 'kom-igang', t: 'Getting started', sub: 'Your first file, and what you are looking at',
      sections: [
        {
          id: 'oppna-forsta', t: 'Open your first file', img: 'tomt-lage.png',
          cap: 'The empty state: drop a file anywhere, or open the example file.',
          lead: 'Drop a file anywhere in the window, or click **Choose file…**. To just try it out there is **Open example file** — sixteen rows of deliberately messy Swedish data, so every tool has something to bite into — and **Open two files to merge**, which opens a customer list and an order list that belong together.',
          notes: [
            'Opens CSV, TXT, TSV and Excel (`.xlsx`). Several files at once become several tabs.',
            'No file is uploaded anywhere. All the work happens in your browser.'
          ]
        },
        {
          id: 'skarmen', t: 'What the screen looks like', img: 'oversikt-app.png',
          cap: 'The whole window with the example file open.',
          lead: 'Six areas, and they are always in the same place.',
          legend: [
            { t: 'The app bar', d: 'The file’s errands: open, profiles, export. Far right: the language switch and the cog.' },
            { t: 'The tab bar', d: 'One tab per open file, each with a checkbox. Tick two tabs and the job cards appear for what can be done with two files.' },
            { t: 'The editing bar', d: 'Undo and redo, then what changes the view (sort, filter, duplicates), then the tools (tools for the column, clean, memory), and last what answers questions about the file (summarise, overview).' },
            { t: 'The table', d: 'Takes the rest of the window. Every header has a column menu (⋮), and it is the way in to most things that concern a column.' },
            { t: 'The panel', d: 'On the right, and only when you have opened something: a tool, the filter, the sort. Close it and the table has the full width again.' },
            { t: 'The status bar', d: 'At the bottom: row count, sorting, a quick sum of the selection, and ● All local.' }
          ]
        },
        {
          id: 'smala-fonster', t: 'Narrow windows', img: 'smalt-fonster.png',
          cap: 'A narrow window: the table takes the full width and the tool sits as a drawer over it.',
          lead: 'If the window is narrower than 1100 pixels — half a screen, or a small laptop — the panel does not sit beside the table but as a **drawer** that slides in over it when you open a tool.',
          notes: [
            'The cross, `Escape`, **Cancel** or **Apply** closes the drawer, as usual.',
            'The app bar and the editing bar scroll sideways when they do not fit. Drag the window wide again and the panel stands beside the table as before.'
          ]
        }
      ]
    },
    {
      id: 'oppna-exportera', t: 'Opening and exporting', sub: 'Into the workshop and out again',
      sections: [
        {
          id: 'oppna-en-fil', t: 'Open a file', img: 'import.png',
          cap: 'The import dialog is shown when the file has something worth remarking on — here an empty row.',
          steps: [
            'Drop the file in the window, or **Open** in the app bar.',
            'If the file is straightforward it opens at once, and the notice says what was guessed: delimiter and encoding. **Change…** in the notice opens the dialog anyway. If the file has something worth remarking on — an empty row, a broken row, characters that do not look right — the dialog is shown first, with the guess and a preview.',
            'Change anything it guessed wrong, and click **Open the file**.'
          ],
          notes: [
            'If the file has Swedish characters, the dialog says outright whether they look right. If they do not, try another encoding.',
            'Broken rows, duplicate headers and Excel’s `sep=;` line are reported instead of quietly disappearing.',
            'An Excel workbook with several sheets lets you pick a sheet. Dates become `YYYY-MM-DD` and numbers get the decimal separator you choose.'
          ]
        },
        {
          id: 'exportera', t: 'Export', img: 'export.png',
          cap: 'The export dialog with format and row choice.',
          steps: [
            '**Export** in the app bar, or `Ctrl+S`.',
            'Choose a format: **Excel file (.xlsx)**, **CSV, Excel-friendly**, **CSV, comma + UTF-8** or **CSV, custom**.',
            'Choose whether **all rows** or only the visible ones go along, and whether hidden columns follow.',
            'Click **Export**.'
          ],
          notes: [
            'Excel is the default: it is the only format that both keeps `01234` as `01234` and writes number columns as real numbers, so that `SUM` works.',
            'With **CSV, custom** you control delimiter, encoding, BOM and line endings separately.'
          ]
        },
        {
          id: 'klistra-in', t: 'Paste as a new file',
          lead: 'If you have copied a whole table from somewhere else, `Ctrl+Shift+V` opens it as a tab of its own instead of typing it into the table you are in.',
          notes: [
            '`Ctrl+C` copies the selection as TSV, which is what Excel understands. `Ctrl+V` pastes TSV or CSV.',
            'If what you paste is bigger than the selection, the tool asks whether to add room, cut it off, or open it as a file of its own. It never cuts off silently.',
            'Pasted tabs are called `Pasted 1`, `Pasted 2` and so on, so two pasted tabs can be told apart.'
          ]
        },
        {
          id: 'byt-namn', t: 'Rename a file', img: 'flik-byt-namn.png', imgWidth: 520,
          cap: 'The tab bar with the name field open.',
          lead: 'The tab’s name is the file’s name: the export suggests it, and the Excel sheet is called that.',
          steps: [
            'Double-click the tab’s name, type the new one and press `Enter`. `Escape` cancels.',
            'Or right-click the tab → **Rename…**, or search for *rename the file* in the command palette.'
          ],
          notes: [
            'If the name collides with another open tab it gets a running number, like `customers (2).csv`.',
            'The name is appearance, not data: it does not go into the undo history, but it is kept until next time.'
          ]
        }
      ]
    },
    {
      id: 'tabellen', t: 'The table', sub: 'Order, weed out and find',
      sections: [
        {
          id: 'kolumnmenyn', t: 'The column menu', img: 'kolumnmeny.png', imgWidth: 300,
          cap: 'The column menu: the usual things right there, the rest under More.',
          lead: 'Click `⋮` in a header, or right-click it. The menu is short on purpose: what you do often is right there, the rest sits under **More**.',
          table: {
            head: ['Item', 'Does'],
            rows: [
              ['Sort A→Z · Z→A', 'Sorts on the column. The direction is worded for the type: smallest first, oldest first.'],
              ['Filter on the column…', 'Opens the filter panel with a rule on the column ready to fill in.'],
              ['Tools for the column…', 'Opens the tool panel for the column.'],
              ['Rename… · Hide the column · Delete the column', 'What they say. F2 in the header renames.'],
              ['More ›', 'Add as a sorting level, Group by the column, Show rows that cannot be parsed, Show hidden columns, Duplicate, Insert empty column, Add column with running number, Move, Fit width to content, Column colour, Colour every cell.']
            ]
          },
          notes: [
            '**Hidden columns**: as soon as something is hidden, the button **Hidden columns (N)** appears in the editing bar, with one row per column and **Show all**. The same is under **More → Show hidden columns (N)** in the column menu, and in the Column overview a click on a hidden column shows it again.',
            'Right-clicking a **cell** gives the cell menu: colour, filter on that very value, the tools for the column, and **Row** with insert, duplicate and delete.',
            'If you select several columns (shift-click the headers) the cell menu applies to all of them: **Merge the N columns…** or delete them in one go.'
          ]
        },
        {
          id: 'sortera', t: 'Sort', img: 'sortera.png',
          cap: 'The sort panel with two levels, one of them on colour.',
          lead: 'Multi-level sorting with Swedish order: `Öberg` after `Zetterlund`, and `Kund 2` before `Kund 10`. First by one column, then by another — and a level can go on the cells’ colour instead of their value.',
          steps: [
            'Click a column header. Shift-click the next header to add another level. The column menu has the same thing as **Sort A→Z**, **Sort Z→A** and **More → Add as a sorting level**.',
            'For more options: **Sort** in the editing bar, or a click on the **Sorted:** chip in the status bar. The panel shows the levels in priority order, with the direction in words — *smallest first*, *oldest first*, *A→Z*.',
            'Choose **By: Colour** on a level to sort on the cells’ colour. Move levels with ↑ and ↓.'
          ],
          notes: [
            'Rows that are equal on level 1 are ordered by level 2, and so on.',
            'Number columns sort numerically and date columns as dates, however they are written. Empty cells always go last, in both directions; a level on colour puts the uncoloured last for the same reason.',
            'If you fix a cell after sorting, the row stays under the cursor. The status bar offers **Sort again** when you are done.',
            'A sort you want in the next file too is saved with **Save the sort in Memory…** at the bottom of the panel. See Memory.'
          ]
        },
        {
          id: 'farg', t: 'Colour', img: 'farg.png',
          cap: 'The table with coloured cells and a coloured column header.',
          lead: 'Seven colours to mark with: cells, rows or a whole column. The colour is a mark for the eye — and something to sort on.',
          steps: [
            'Select the cells, right-click → **Colour** and pick one. **Remove colour** takes it away.',
            'Right-click a row number → **Colour the row** for the whole row.',
            'Column menu → **More → Column colour** gives the header a colour, as a label for finding the column. **Colour every cell** sits next to it.'
          ],
          notes: [
            'Cell colour is an undo step and goes along in the Excel export as a fill. A CSV has no room for colour, and the export dialog says so.',
            'The colours are still there when you open the page next time, and follow when rows are fetched into another file or split into rows.',
            '**Sort** can order the rows by colour, and **Compare** colours the differences for you.'
          ]
        },
        {
          id: 'filter', t: 'Filter', img: 'filter.png',
          cap: 'The filter panel with a rule on Ort.',
          lead: 'A filter is a list of rules. Each rule can be switched off without being removed.',
          steps: [
            '**Filter** in the editing bar → **＋ Add rule**. Quicker: column menu → **Filter on the column…**, or right-click a cell → **Filter on “the value”**.',
            'Choose column, operator and value. The rules show as chips above the table.',
            'Choose whether **all rules must match** or **any one is enough**.'
          ],
          notes: [
            'The operators follow the column’s type: size comparisons and `between` exist only on numbers and dates.',
            '**Show the rows the filter hides instead** inverts the selection — the easiest way to discover you have filtered out the wrong things.',
            'When the selection is right, **Make the selection permanent** does just that: keep only the visible rows, or delete them. Both can be undone.',
            'An empty cell only matches `is empty`. It is not “not Malmö”, it is unknown.',
            'A filter you use every month is saved with **Save the filter in Memory…** at the bottom of the panel. See Memory.'
          ]
        },
        {
          id: 'dubbletter', t: 'Duplicates', img: 'dubbletter.png',
          cap: 'The duplicates panel with Namn and E-post as the key: the numbers first, the columns as chips.',
          lead: 'Finds rows that are equal in the columns you choose — almost always what you want, since two records about the same person tend to differ on a running number or a date.',
          steps: [
            '**Duplicates** in the editing bar. The panel starts with the numbers: how many groups, and how many rows a cleanup would remove.',
            'Under **Rows count as the same when they match in** the columns stand as chips. Click away what is allowed to differ — the running number, the date — until the groups are the ones you mean.',
            '**Show** switches between all rows and only the duplicates, grouped with a line between them.',
            'Choose which row stays and click **Delete**.'
          ],
          notes: [
            '**More options** holds **Ignore** UPPERCASE and extra whitespace when comparing, and **When removing, keep** the first or the last row **in file order**, not in the order you happen to be looking at.',
            'If the rows differ outside the key, the panel says so, so that you do not throw away a row that carried details the other one lacks. Click the ring by the row number for the row that should stay in each group.',
            '**Similar columns** further down lists columns that mostly have the same values as another — usually the same field twice. **Put next to it** places them side by side, and **Colour in the table** gives each pair its own tone in header and cells.',
            'The headers carry small marks on their own: `N× duplicate` on a column that ought to be unique but has repeats, and `≈` on a column that resembles another. The mark is a button. If you would rather not see them, **Marks in the headers** is in the settings.'
          ]
        },
        {
          id: 'sok', t: 'Search', img: 'sok.png',
          cap: 'The search bar with a match counter.',
          lead: '`Ctrl+F` searches accent-insensitively: `oberg` finds `Öberg`. Matches are highlighted and counted.'
        },
        {
          id: 'angra', t: 'Undo and redo',
          lead: '`Ctrl+Z` undoes, `Ctrl+Y` redoes — everything. The buttons on the far left of the editing bar do the same, and the number on **Undo** says how many steps there are to go back.',
          notes: ['A tool run over several columns is undone as a single step.']
        }
      ]
    },
    {
      id: 'stada', t: 'Cleaning and rewriting', sub: 'The tools that rewrite values',
      intro: 'The tools that rewrite values are gathered in **one panel per column**, with what fits the column’s content at the top. The clean panel takes what usually needs doing to text before it can be compared.',
      introNotes: [
        'All the tools work the same way: they draw the proposal in your own cells while you set things up, and change nothing until you click **Apply**.',
        '`Only changed` and `Only problems` filter down to just those rows. `Ctrl+Z` brings it back.',
        'Dates, numbers, phone numbers and find & replace run over **the whole selection**: select twelve month columns with shift-click on the headers, right-click and run once.'
      ],
      sections: [
        {
          id: 'verktyg-for-kolumnen', t: 'Tools for the column', img: 'kolumnverktyg.png',
          cap: 'The tool panel for a date column: what fits at the top, the rest in groups.',
          lead: 'One panel per column, with what fits the column’s content at the top.',
          steps: [
            'Column menu → **Tools for the column…**, or **Tools** in the editing bar for the column you are in. Right-clicking a cell has the same item.',
            'At the top sits **Fits this column**: the tool that has read the content and has something to say — *14 of 16 can be read as dates, in 4 formats*. The rest stand in groups: **Rewrite the values** (Dates, Numbers, Phone numbers), **Split and merge** (Split the column, Split into rows, Merge columns), **New columns from this one** (Email → name, Build column from template, Calculate) and **Replace** (Find and replace).',
            'Click a card and the tool opens in the same panel.'
          ]
        },
        {
          id: 'stada-panel', t: 'Clean', img: 'stada.png',
          cap: 'The clean panel for the Status column: every card says how many cells it would touch.',
          lead: 'What usually needs doing to text before it can be compared: whitespace, case, empty rows. **Clean** in the editing bar.',
          steps: [
            'Choose **What is cleaned**: the whole file, or the column you are in.',
            'Each card says how many cells it would touch. What would change nothing is shown as *clean* and cannot be ticked.',
            'Tick what you want done, read **How it turns out**, and click **Clean**.'
          ],
          table: {
            head: ['Card', 'Does'],
            rows: [
              ['Trim whitespace', 'Removes whitespace first and last'],
              ['Collapse double spaces', 'Several spaces become one'],
              ['Remove invisible characters', 'Zero-width characters, hard spaces, decomposed letters'],
              ['UPPERCASE · lowercase · Capital First Letter', 'Changes case — Anna-Lena and O’Brien survive. Per column only.'],
              ['Delete completely empty rows · columns', 'What has nothing in it at all']
            ]
          },
          notes: [
            'Rows and columns that sit in Memory and exist in this file stand under **From Memory**, pre-ticked.',
            'The whole cleanup is one undo step.'
          ]
        },
        {
          id: 'datum', t: 'Dates', img: 'datum.png',
          cap: 'The date tool lists the formats the column actually contains, with counts and examples from your file.',
          lead: 'Rewrites mixed date formats into a single one.',
          steps: [
            'Tools for the column → **Dates**.',
            'The panel lists the formats the column actually contains, with counts and examples from your file.',
            'Choose **Rewrite to**, e.g. `YYYY-MM-DD`. The table shows `before → after` at once.',
            'Click **Apply**.'
          ],
          before: { label: 'Mixed in the file', items: ['2026-08-27', '27/8 2026', '27 aug 2026', '45231'] },
          after: { label: 'After Apply', items: ['2026-08-27', '2026-08-27', '2026-08-27', '2026-08-27'] },
          notes: [
            '`03/04/2026` can be 3 April or 4 March. The tool looks for evidence in the column first and asks only when there is none.',
            'Excel dates left as serial numbers (`45231`) are only interpreted if you tick it.',
            'Tick **Put the result in a new column** if you want to keep both `2026-08-27 12:55` and `2026-08-27`.',
            'Rows that cannot be parsed can be left as they are, written `INVALID` or emptied — you choose.'
          ]
        },
        {
          id: 'tal', t: 'Numbers', img: 'tal.png',
          cap: 'The number tool strips kr, per cent and thousands separators.',
          lead: 'Turns text that looks like numbers into real numbers.',
          steps: [
            'Tools for the column → **Numbers**.',
            'Choose **decimal comma** or **decimal point**, and how many decimals.',
            'Click **Apply**.'
          ],
          before: { label: 'Text in the file', items: ['1 240,50 kr', '(1 240,50)', '1240–', '12 %'] },
          after: { label: 'Real numbers', items: ['1240,50', '−1240,50', '−1240,00', '12,00'] },
          notes: [
            'Strips `kr`, `%` and thousands separators, and reads the bookkeeping forms `(1 240,50)` and `1240–` as negative numbers.',
            'The dot’s ambiguity is handled like the dates’: is `1.234` a decimal or a thousand? Evidence first, then ask.',
            'The column becomes typed as number, so sorting goes the numeric way and the Excel export writes real numbers.'
          ]
        },
        {
          id: 'telefon', t: 'Phone numbers', img: 'telefon.png',
          cap: 'The phone tool normalises numbers so that they can be compared between files.',
          lead: 'Normalises phone numbers so that they can be compared between files.',
          steps: [
            'Tools for the column → **Phone numbers**.',
            'Choose which country numbers without a country code belong to.',
            'Choose `+46701234567` or `0701234567`, and **Apply**.'
          ],
          before: { label: 'As written', items: ['070-123 45 67', '0046 70 1234567', '+46 (0)70 123 45 67'] },
          after: { label: 'Normalised', items: ['+46701234567', '+46701234567', '+46701234567'] },
          notes: ['No pretty grouping with spaces — the area code’s length varies, and a guess that goes wrong looks plausible.']
        },
        {
          id: 'epost', t: 'Email to name', img: 'epost.png',
          cap: 'The email tool picks name and domain parts out as new columns.',
          lead: 'Picks name and domain parts out of an address, as **new** columns alongside.',
          steps: [
            'Tools for the column → **Email → name**.',
            'Choose what you want under **Take**: first name, last name, both as separate columns, `First Last`, domain, domain without TLD, or TLD.',
            'Click **Create the column**.'
          ],
          notes: [
            'Role addresses like `info@` do not become people.',
            'Å, ä and ö cannot be recovered from an address. The panel says so outright.'
          ]
        },
        {
          id: 'dela', t: 'Split a column', img: 'dela.png',
          cap: 'The new columns are drawn as ghost columns with a dashed border before they are created.',
          lead: 'Splits a column into several new ones.',
          steps: [
            'Tools for the column → **Split the column**.',
            'Choose where the split happens: **at every**, **at the first**, **at the last** occurrence of a character, or **after a number of characters**.',
            'Choose the character and the number of new columns, and click **Create 2 columns**.'
          ],
          notes: [
            '**At the last** space keeps double names together: `Anna Karlsson` and `Carl-Johan Nilsson` split alike.',
            'What does not fit ends up in the last column instead of disappearing. The panel warns when that happens.',
            '**By a pattern** is the fifth way, and it is the template backwards: write the value as it looks and put braces around what you want to pick out. The text in between is the delimiters, and every brace becomes a column with its own name.',
            'That the closing text has to sit at the end is what strips the `<>` for free — no regular expression needed. Delimiters inside are searched from the left, just like **At the first**.',
            'A value that does not match the pattern gives empty cells and counts as a problem. **Only unmatched** filters down to just those, and the source column stays untouched, so nothing is lost.'
          ],
          before: { t: 'The value', items: ['last1 first1 <last1.first1@example.com>'] },
          after: { t: 'The pattern {Name} <{Email}> gives', items: ['Name: last1 first1 · Email: last1.first1@example.com'] }
        },
        {
          id: 'dela-till-rader', t: 'Split into rows',
          lead: 'Splits a column vertically instead of horizontally: **one row per part**. Addresses pasted from Outlook sit as `a <x@y>; b <z@w>; c <q@r>` in a single cell, and they are not three fields on one person — they are three people.',
          steps: [
            'Tools for the column → **Split into rows**.',
            'Choose at which character.',
            'Click **Create new tab with 48 rows**. The count is on the button.'
          ],
          notes: [
            'The result is a **new tab**. The original tab is not touched, and the other columns’ values follow down onto the new rows.',
            'The split goes on **what you see**: if you have filtered, those are the rows that are split, and the panel says so.',
            'A cell without the delimiter gives an unchanged row. No row disappears because a cell was empty.',
            'If you paste the list as a file of its own, the import guesses semicolon — right for a CSV, wrong for an address list where the semicolons separate *people* and not *fields*. Choose **Pipe** in the import dialog, and the row holds together. That is the only place the choice can be made: afterwards it is already split.',
            'The other way round there is **Group and summarise** with the calculation *list*. It cuts at fifty values and writes out how many more there were, so a cut list never looks like a complete one.'
          ]
        },
        {
          id: 'slaihop-kolumner', t: 'Build column from template', img: 'slaihop-kolumner.png',
          cap: 'The template tool builds a new column from a template, with an exception for the first and last row.',
          lead: 'Builds a new column from a template. Two things in one: the template merges columns, and it puts a structure around every value. Everything outside the braces comes along as written, so the template builds a line of SQL just as readily as a full name.',
          steps: [
            'Tools for the column → **Build column from template**.',
            'Write the template, e.g. `{First name} {Last name}` or `(\'{Username}\'),`. **Add column** inserts a name for you.',
            'If the last row needs to look different — a SQL list lacks the comma there — tick **The last row should look different** and change only the ending.',
            'Click **Create the column**.'
          ],
          notes: [
            'Column names that do not exist are reported as an error instead of quietly becoming empty.',
            '**Tidy gaps after empty values** removes the double spaces that otherwise appear when a field is empty.',
            'The box **How it turns out** shows the first, middle and last row from your own file. Otherwise the exception shows in two cells out of a thousand.',
            'First and last row are counted in **the order you see now** — the same order `Ctrl+C` copies. A physical interpretation would have put the comma on the last copied row.',
            '**The column remembers its template** with **Remember the template for the column** ticked. The header gets the `template` mark, and the column is **never** recalculated by itself — but when the sources have changed the mark turns yellow and the status bar offers **Update**, just as *Sort again* does for a sorted list. The update is a single `Ctrl+Z`.',
            'The column menu has **Update from the template**, **Change the template…** and **Switch the template off** when the column has one. If you rename a source column the template follows; if you delete one the mark says so instead of the column filling with half values.',
            '**A switched-off template is not thrown away.** The mark fades to a dashed border, the status bar goes quiet and the column stops following its sources — but the template is still there, and **Switch the template back on** brings it back. Tomorrow too, and after a reload too: `Ctrl+Z` only helps those who notice the mistake at once.',
            '**The template you last ran stays.** The field is pre-filled with it, and **Recently used** shows the eight latest as buttons. The list is kept in the browser; *Start over* empties it. If the latest one mentions a column the file lacks, it is not filled in, but it remains as a button.'
          ],
          before: { t: 'The template', items: ["('{Namn}'),", "last row: ('{Namn}')"] },
          after: { t: 'The column', items: ["('Anna Karlsson'),", "('Greta Öhrn')"] }
        },
        {
          id: 'sla-ihop-kolumner', t: 'Merge columns',
          lead: 'The same tool as the template, but for the most common case: two or more columns that should become one.',
          steps: [
            'Select the columns with shift-click on the headers, in the order they should be joined.',
            'Right-click → **Merge the N columns…**, or **Tools** in the editing bar → the **Merge columns** card.',
            'The template is pre-filled with the columns. Choose what goes between them — space, comma, hyphen, nothing or your own — and click **Create the column**.'
          ],
          notes: [
            'The source columns stay. Delete them afterwards if you do not want them, or hide them.',
            'If the result needs to look different for empty fields or on the last row, the tool has the same options as Build column from template.'
          ]
        },
        {
          id: 'rakna', t: 'Calculate', img: 'rakna.png',
          cap: 'The calculate tool with a formula. The error shows while you type.',
          lead: 'A new column from a formula.',
          steps: [
            'Tools for the column → **Calculate**.',
            'Write the formula, e.g. `{Qty} * {Price}`, `ROUND({Amount} * 1,25; 2)` or `{End} - {Start}`.',
            'Choose decimals and decimal separator, and click **Create the column**.'
          ],
          notes: [
            'Four operations, parentheses and the functions `ROUND`, `ABS`, `MIN`, `MAX`. The error in the formula shows while you type.',
            'Numbers are written as in the file: `1 240,50` works as well as `1240.5`.',
            'A date column counts as days, so `{End} - {Start}` gives the difference in days.',
            'Empty cells, text that is not a number and division by zero give **empty, not zero**. A gap can be seen; a wrong zero cannot.'
          ]
        },
        {
          id: 'ersatt', t: 'Find and replace', img: 'ersatt.png',
          cap: 'Find and replace with literal search.',
          steps: [
            'Tools for the column → **Find and replace**.',
            'Type what to find and what it should become.',
            'Click **Apply**.'
          ],
          notes: [
            'Literal search is literal: `1.5` does not match `125`.',
            'Tick **Regular expression** for patterns. The error shows while you type.',
            '**Whole cell** only replaces when the whole value matches, not part of it.'
          ]
        }
      ]
    },
    {
      id: 'sammanfatta', t: 'Summarising and analysing', sub: 'Answers from the data, without touching it',
      sections: [
        {
          id: 'gruppera', t: 'Group and summarise', img: 'gruppera.png',
          cap: 'The grouping dialog with sum per city. The box “How it turns out” shows the result while you set it up.',
          lead: '*Sum of Amount per City*, *number of orders per customer*, *first and last date per project* — one row per group.',
          steps: [
            '**Summarise…** in the editing bar, or column menu → **More → Group by the column…** with the column already chosen.',
            'Choose the columns to **group by**.',
            'Add the calculations: row count, sum, average, smallest, largest, filled count, unique count, first, last or the values listed.',
            'The box **How it turns out** shows the result while you set it up. Click **Create the tab**.'
          ],
          notes: [
            'The result is a **new tab**. The original is not touched.',
            'Grouping goes on **what you see**: if you have filtered to 2024, the sum is 2024’s sum.',
            'A sum without readable numbers becomes **empty, not zero**.',
            'Rows lacking a value in the grouping columns are not counted in any group — they are reported, and **More options** lets you include them as a group of their own.'
          ]
        },
        {
          id: 'kolumnoversikt', t: 'Column overview', img: 'kolumnoversikt.png',
          cap: 'One row per column with type, fill rate, unique values and problems.',
          lead: 'Answers the question you ask before you start: *what kind of file is this?*',
          steps: [
            '**Overview** in the editing bar.',
            'One row per column with type, fill rate, unique values and problems. Hidden columns are listed too, marked as hidden, and can be shown again from here.',
            'Click a suggestion on the right — the right tool opens on the right column.'
          ]
        }
      ]
    },
    {
      id: 'flera-filer', t: 'Multiple files', sub: 'Put together data from several sources',
      intro: 'Open the files as separate tabs, and **tick two of them** in the tab bar. The job cards appear above the table, one per job. Every job ends in the same choice — a new file, or into the file you started from — and always has a preview.',
      sections: [
        {
          id: 'jobbkorten', t: 'The job cards', img: 'jobbkort.png',
          cap: 'The job cards above the table when two tabs are ticked.',
          lead: 'Four cards, one per job. The cards follow you into the view, so you can see which job you are in and switch without leaving.',
          table: {
            head: ['Card', 'Does'],
            rows: [
              ['Fetch columns', 'Adds details from one file to the other, row by row, matched on a key. Like VLOOKUP, but with the answer key visible.'],
              ['Update from file', 'Writes new values from one file into the rows that already exist in the other, matched on a key. Only what differs is changed.'],
              ['Compare', 'Puts columns against each other and says what is equal, what differs and what is missing.'],
              ['Stack rows', 'Puts the files on top of each other into one list, with or without a template that decides the shape.']
            ]
          },
          notes: [
            '**‹ Back to the table** closes the view; the settings stay.',
            'With a single file open you reach the jobs through the command palette: *Merge with another file…*, *Compare with another file…*.',
            'Every job ends in the same choice, **Result**: **New file** (the default — the files are not touched) or **In the file** — the button carries the file’s name — where the answer is written into the file you started from as an undo step. And before you choose there is always **Preview**.'
          ]
        },
        {
          id: 'hamta-kolumner', t: 'Fetch columns', img: 'slaihop.png',
          cap: 'Step one: the rule, the three numbers and how the rows pair up. Look in the files at the bottom.',
          lead: 'Three steps, and you see the numbers change while you set things up. Step one answers **which rows belong together**.',
          steps: [
            'At the top stands which file is the **base** and which one it is **fetching from**. **⇄** swaps sides.',
            'The **rule**: one column pair, `Namn = Name`. The tool has already tried the columns against each other and chosen the pair that gives the most matches, and says why. Change it freely, or **Add another pair** if the same person has to match in two ways.',
            '**Comparison** says how the values are judged: plain (ignores case and whitespace), exact, without å ä ö, digits only, email against name, or name against first + last name. **Empty keys never match.**',
            'Read the three boxes: how many rows **find their row**, how many are **missing** in the other file, and how many **exist only** there. **Deal with them ›** on a box opens Work through the rest for just those rows; the checkbox **Bring them along anyway, as rows of their own at the end** includes the other file’s leftovers.',
            '**How they pair up** shows the pairs row by row, and **Look in the files** at the bottom shows the first rows from both. Click a header there to use the column in the rule.',
            'Click **Next: what to fetch →**.'
          ],
          notes: [
            'If a row matches several, the panel says so, and you choose: take the first, one row per match, or leave empty.',
            '**Other pairs that were tried** shows what else could have been the key, with its number of matches.'
          ]
        },
        {
          id: 'vad-som-hamtas', t: 'What is fetched', img: 'slaihop-steg2.png',
          cap: 'Step two: the columns to take as chips, and a file sample with the fetched columns.',
          lead: 'Step two: **which columns** should come along from the other file.',
          steps: [
            'The columns stand as chips, ticked by default. Click to leave out or add. The key column is locked — it always comes along when the rows from both files are included.',
            '**Which rows come along**: only the base’s rows, or all rows from both files.',
            '**More options** has a **name prefix** for the fetched columns, handy when both files have a column with the same name.',
            'The file sample on the right shows what the base looks like with the chosen columns. Click **Next: see the result →**.'
          ]
        },
        {
          id: 'resultatet', t: 'The result of the fetch', img: 'slaihop-resultat.png',
          cap: 'Step three: the result row by row, and the buttons for running.',
          lead: 'Step three shows **How the result turns out** as a table — rows that found their partner, with the fetched columns filled in, and rows that did not, with empty cells.',
          steps: [
            'Read the line at the bottom: *The result gets N rows.*',
            'Choose **Result**: **New file** or **In the file**.',
            'Click **Fetch the columns**.'
          ],
          notes: [
            'The result gets a **Match** column: `match`, `no match`, `several matches` or *only in the other file*. It makes the unmatched rows filterable afterwards.',
            '**← Back** goes to the previous step with everything kept. **Work through the rest…** opens the workbench for the rows left over.'
          ]
        },
        {
          id: 'forhandsgranska', t: 'Preview', img: 'forhandsgranska.png',
          cap: 'The preview: the whole result as a table, without anything being saved.',
          lead: '**Preview** sits in the footer of all three jobs. It shows the **whole** result as a table, not just the first rows — and saves nothing, neither in a new file nor in the one you started from.',
          notes: [
            'Scroll, read, look for the row that looks wrong. **‹ Back to the settings** takes you back with everything kept.',
            'If it is right: run the job from the settings as usual.'
          ]
        },
        {
          id: 'beta-av-resten', t: 'Work through the rest', img: 'verkstad.png',
          cap: 'The workbench: three numbers, two leftover lists and a bench that compares the rows field by field.',
          lead: 'For the rows that were left over. A fetch never ends at a hundred per cent.',
          steps: [
            '**Deal with them ›** on one of the boxes in step one, or **Work through the rest…** in step three. If you come back later there is **Continue** in the status bar and `⟡` on the tab.',
            'Three numbers at the top: how many still find their partner, how many are **left to look at**, and how many match several rows and need a choice.',
            'The unmatched rows sit as two lists. Click a row in each and compare them field by field on the **bench**, and **Pair up**.',
            '**Try another column or similar rows** unfolds a new attempt: another column in each file, or fuzzy similarity, and **Run a round**. Whatever then finds its partner disappears from the lists.',
            '**Write off everything that is left** when the rest should not come along. **Merge** writes the result.'
          ],
          notes: [
            '**Fuzzy similarity** exists only here, never over the whole file. The score is shown as two numbers — spelling and order — so that it says *why*.',
            'The leftover list distinguishes a row without a partner, a row whose key is empty, and a row that matches several and needs a choice. The rows that were left over are also marked in the table, so you can see them there.',
            'The work survives closing the view and reloading the page. **Export the leftover lists** gives one CSV per file to pass on. **Throw the work away** starts over.'
          ]
        },
        {
          id: 'lagg-ihop-rader', t: 'Stack rows', img: 'kombinera.png',
          cap: 'Step by step: the main file’s columns on the left, the other file’s tiles on the right, and the files below.',
          lead: 'Puts files **on top of each other**. Twelve monthly files, three salespeople’s customer lists — the same kind of data, but the headers are named differently.',
          steps: [
            'On the left stand **Files to stack** — tick the ones that should go in — and **Rows to include**: all, or only the ones shown now.',
            'The **Step by step** view is the default. It takes one file at a time against the **main file**: the main file’s columns stand as rows, and the other file’s columns as tiles to drag to the right row. Equal names and equal content are already paired; **Auto-match** pairs the rest.',
            'Below stands **This is what the files look like**: the first rows from each file, with ✓ on the columns that are linked.',
            '**Next: what was left over ›** when there are more files. When everything is decided: click **Combine the rows**.'
          ],
          notes: [
            'Headers lie: `Contact` can be a name in one file and an address in the other. That is why one of the column’s values stands under every name.',
            'A column that exists only in some files needs a **decision**: **Include** (empty where it is missing) or **Skip**. **Include all** and **Skip all** take them in one go.',
            '**Column with the source file’s name** comes along by default, since the row number starts over for every file.',
            'The result is a **new tab** unless you choose **In the file**.'
          ]
        },
        {
          id: 'listan-och-kartan', t: 'The list and the map', img: 'kombinera-lista.png',
          cap: 'The list view: one row per target column, grouped by what needs a decision.',
          lead: '**View** switches between three ways of seeing the same linking. Pick the one that fits how you think.',
          notes: [
            '**List**: one row per target column, grouped into **Needs a decision**, **Decided** and **In all files**. Click the name to open the row and choose a source column per file, a **default value** for the files that give nothing, or **Same column as…** if two target columns mean the same thing.',
            '**Map**: tiles per file that you drag to the right row. Good when you want to see everything at once.',
            '**Step by step**: one file at a time against the main file, as in Stack rows.',
            'A default value only fills the files where the column is **missing** — a cell that exists but is empty is never touched.'
          ]
        },
        {
          id: 'mall', t: 'A template decides the shape',
          lead: 'The same job, but the shape comes from a **template file**: a document with headers only, which decides which columns the result has, what they are called and in what order they come.',
          steps: [
            'Under **Shape of the result**, choose **A template**.',
            '**Open template file…**, or try it with **Example template**. The template opens as a tab of its own and stands as the **Target shape**.',
            'Point out where every target column should take its value from, and click **Combine the rows**.'
          ],
          notes: [
            'Example rows in the template never come along, but are shown as a hint.',
            'Columns that exist in the files but not in the template are not thrown away quietly — they are asked about.'
          ]
        },
        {
          id: 'jamfor', t: 'Compare', img: 'jamfor.png',
          cap: 'The compare view with two column pairs, the settings and the differences.',
          lead: 'Puts one column against another — in two files, or in the same file — and says per row what is equal, what differs and what is missing. The answer is written as colour in the cells, as a result column, or both.',
          steps: [
            'At the top stands which files are compared. Choose others in the dropdowns; the same file twice compares two columns in one file.',
            '**Columns being compared**: **＋ Add a pair** and click a column in each file, or **Auto-match** to pair columns with the same values or similar names. Each pair is judged on its own, and has its own way of comparing: plain, exact, without å ä ö or digits only.',
            '**Settings**: **Rows meet** row by row (row 1 against row 1, in the order you see the rows) or *exists anywhere* (every value is looked up anywhere in the other column); **Colour the cells**; **Result column** in the left file, in both, or none.',
            'The counters on each pair — *equal*, *differ*, *missing* — and the **Differences** list update while you set things up. Click **Compare**.'
          ],
          notes: [
            'Row by row goes on what you see: sort both tabs on the same key first, so the right rows meet.',
            'Equal is coloured green, differs red and missing orange. Equal is off by default — it is the differences you are looking for.',
            'The result column contains `equal`, `differs`, `missing` or `both empty`, can be filtered on, and sorts from equal to missing. In lookup mode the number of matches is included.',
            'With **New file** colour and column are written into a copy; with **In the file** into the tabs themselves, and `Ctrl+Z` there brings both back. The notice after the run has an **Undo** that reverts everything.',
            '**Classic** at the top right is the older view with dropdowns and checkboxes. The same comparison, a different shape.'
          ]
        },
        {
          id: 'uppdatera', t: 'Update from file', img: 'uppdatera.png',
          cap: 'Update from file with the key, the columns being updated and the changes.',
          lead: 'A list you work with, and a newer file with current values for some of the rows. The tool writes the new values into the rows that already exist, matched on a key, and touches nothing else.',
          steps: [
            'At the top: which file is **the list** and which it is **updated from**. **⇄** swaps them.',
            '**Rows belong together when they agree in**: the key, such as `Username = Username`. The proposal is the pair that gives the most matches. The counters say how many rows find their row, how many are missing from the update (they are left alone) and how many exist only in the update.',
            '**Columns being updated**: `End date ← End date`. Columns with the same name are proposed. Each pair shows how many cells change and how many are already equal.',
            '**The changes** lists every cell that would be written, with the key, the column, before and after. **Update N cells** writes them.'
          ],
          notes: [
            'An empty value in the update does not clear the cell unless you tick it: empty in an export more often means unknown than deleted.',
            'The changed cells are coloured yellow so they can be found afterwards. The tick can be turned off.',
            'Rows that exist only in the update are skipped by default, or added at the end of the list with the key and the updated columns filled in.',
            'If a row matches several rows in the update, the first is used, and the counters say so.',
            '**New file** writes to a copy; **In the file** writes to the list itself, as a single `Ctrl+Z`.'
          ]
        }
      ]
    },
    {
      id: 'spara', t: 'Keeping your work', sub: 'Memory, profiles, tabs and starting over',
      sections: [
        {
          id: 'minnet', t: 'Memory', img: 'minnet.png',
          cap: 'The memory panel with one rule: delete the column Postnr.',
          lead: 'The same export file arrives every week, and the same column has to go every time. Memory is the list of such things — and it only learns when you tell it to.',
          steps: [
            'Switch it on under **Memory** in the settings, or the first time the notice asks.',
            'Do what you usually do: delete a column or a row, move a column, run a tool. The notice gets the button **Remember?** — press it, and it is in Memory.',
            'The next file that has the column gets it suggested under **From Memory** in the Clean panel, pre-ticked. Tools you have asked it to remember run as soon as a file with the column opens, with a notice saying what was done and an **Undo**.'
          ],
          notes: [
            '**Memory** in the editing bar opens the panel: the rules in groups (rows, columns, position, tools, quick picks, names), **Run now in the file** to run a rule without saving it, and **Forget** to remove one.',
            'A filter or a sort you use every time is saved as a **quick pick** with **Save … in Memory…** at the bottom of the respective panel, and is switched on in the next file with the same columns.',
            'Is the column called something else in the next file? Under **Missing in the file** the panel asks *Is it called something else here?* — one click per new name variant, then it is recognised everywhere.',
            'You can have several memories, one per supplier of files: **New…** at the top of the panel. Every memory takes a **fingerprint** of the column names, so that it only suggests itself in files that resemble the one it learned in.',
            '**Save to file** and **Load file…** move a memory to another computer. A switched-off memory suggests nothing and learns nothing, but the rules stay.'
          ]
        },
        {
          id: 'profiler', t: 'Profiles', img: 'profiler.png',
          cap: 'The profile dialog shows the steps you have done in this file.',
          lead: 'The same export file arrives every month, and the same ten operations need doing again. A profile is the list of those operations, in order.',
          steps: [
            '**Profiles…** in the app bar.',
            'The dialog shows what you have done in this file. **Save as a profile** with a name.',
            'Open next month’s file and press **Run** on the profile.'
          ],
          notes: [
            'Columns are matched by **name**, since a column id means nothing in another file. If a step cannot find its column, it says so.',
            'Only what can be repeated is included. A hand-edited cell or a deleted row points at that file’s rows and is greyed out with its reason.',
            'After the run it says step by step what happened. `Ctrl+Z` goes back one step at a time.',
            '**Save to file** if the profile should travel somewhere else.',
            'The difference from Memory: a profile is a **sequence** you run with one press, Memory is **individual rules** that suggest themselves when they fit.'
          ]
        },
        {
          id: 'flikarna', t: 'Your tabs come back',
          lead: 'The files you have open are kept in your own browser — with sorting, filter, duplicate view and selection — and come back the next time you open the page. A closed tab is forgotten at once.',
          notes: [
            '**The undo history does not come along.** The tool tells you so when the tabs come back.',
            '**Forget saved files** in the command palette empties what is saved but leaves the tabs standing.'
          ]
        },
        {
          id: 'borja-om', t: 'Start over', img: 'borja-om.png', imgWidth: 520,
          cap: 'The dialog lists what is saved before anything is cleared.',
          lead: 'When you are done: click **● All local** in the status bar.',
          steps: [
            'The dialog lists what there is — open files with row counts, work begun in the workbench, and how many bytes the browser has saved.',
            'Files with changes that have not been exported are listed separately.',
            'Click **Clear everything.** The page reloads.'
          ],
          warn: 'This is one of the few actions that **cannot** be undone.'
        }
      ]
    },
    {
      id: 'genvagar', t: 'Shortcuts and settings', sub: 'The palette, the keyboard and the look',
      sections: [
        {
          id: 'palett', t: 'The command palette', img: 'palett.png', imgWidth: 520,
          cap: 'Ctrl+K opens the palette.',
          lead: '`Ctrl+K` opens the palette. It is the way for anyone who knows *what* they want to do but not where the button is.',
          notes: [
            'The search is literal and accent-insensitive, and also finds Swedish: `ångra`, `slå ihop`.',
            'The column commands apply to the column the cursor is in, and show the column’s name.',
            'From here you also reach what has no button: *Paste as a new file*, *Forget saved files*, and the multi-file jobs when you only have one file open.'
          ]
        },
        {
          id: 'tangentbord', t: 'Keyboard',
          kbd: [
            ['Ctrl+K', 'The command palette'],
            ['Ctrl+F', 'Search'],
            ['Ctrl+S', 'Export'],
            ['Ctrl+Z · Ctrl+Y', 'Undo · Redo'],
            ['Enter · F2 · double-click', 'Edit the cell'],
            ['Shift + arrow keys', 'Extend the selection'],
            ['Ctrl+D', 'Fill down'],
            ['Delete', 'Empty the selection'],
            ['Ctrl+C · Ctrl+V', 'Copy · Paste (TSV, like Excel)'],
            ['Ctrl+X', 'Cut'],
            ['Ctrl+A', 'Select all'],
            ['Ctrl+Shift+V', 'Paste as a new file'],
            ['F2 in the header', 'Rename the column'],
            ['The menu key', 'Opens the menu at the selection']
          ]
        },
        {
          id: 'installningar', t: 'Language and theme', img: 'installningar.png', imgWidth: 520,
          cap: 'The settings dialog, from the cog far right in the app bar.',
          lead: 'Far right in the app bar: the language switch `SV | EN` and the cog, which opens the settings. `Ctrl+,` does the same. The choices take effect at once and are saved.',
          notes: [
            '**Theme** can follow the system, or be locked to light or dark.',
            '**Density** controls the row height in the table: compact shows more rows on screen.',
            '**Memory** on or off. See Memory.',
            '**Marks in the headers** on or off: the small marks for repeats and similar columns.',
            '**Language** only changes the labels. Sorting is still Swedish, numbers are still written `1 240,50` and the date tool still reads `augusti` — otherwise the same file sorted in two languages would have given two orders.',
            '**Storage** says whether saving works, and has *Forget saved files* and *Start over…*. Under **About** is the version.'
          ]
        }
      ]
    }
  ]
};
