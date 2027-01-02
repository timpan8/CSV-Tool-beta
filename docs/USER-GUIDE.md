# User guide

How to use CSV-verkstan, one tool at a time. Each section says what the tool does, how to run it and what is worth knowing — nothing more.

[← Back to the README](../README.md) · [På svenska](ANVANDARGUIDE.md)

## Contents

| Area | Sections |
| --- | --- |
| **[1. Getting started](#getting-started)** | [What the screen looks like](#what-the-screen-looks-like) · [Narrow windows](#narrow-windows) |
| **[2. Opening and exporting](#opening-and-exporting)** | [Open a file](#open-a-file) · [Export](#export) · [Paste as a new file](#paste-as-a-new-file) · [Rename a file](#rename-a-file) |
| **[3. The table](#the-table)** | [The column menu](#the-column-menu) · [Sort](#sort) · [Colour](#colour) · [Filter](#filter) · [Duplicates](#duplicates) · [Search](#search) · [Undo and redo](#undo-and-redo) |
| **[4. Cleaning and rewriting](#cleaning-and-rewriting)** | [Tools for the column](#tools-for-the-column) · [Clean](#clean) · [Dates](#dates) · [Numbers](#numbers) · [Phone numbers](#phone-numbers) · [Email to name](#email-to-name) · [Split a column](#split-a-column) · [Split into rows](#split-into-rows) · [Build column from template](#build-column-from-template) · [Merge columns](#merge-columns) · [Calculate](#calculate) · [Find and replace](#find-and-replace) |
| **[5. Summarising and analysing](#summarising-and-analysing)** | [Group and summarise](#group-and-summarise) · [Column overview](#column-overview) |
| **[6. Multiple files](#multiple-files)** | [The job cards](#the-job-cards) · [Fetch columns](#fetch-columns) · [What is fetched](#what-is-fetched) · [The result of the fetch](#the-result-of-the-fetch) · [Preview](#preview) · [Work through the rest](#work-through-the-rest) · [Stack rows](#stack-rows) · [The list and the map](#the-list-and-the-map) · [A template decides the shape](#a-template-decides-the-shape) · [Compare](#compare) · [Update from file](#update-from-file) |
| **[7. Keeping your work](#keeping-your-work)** | [Memory](#memory) · [Profiles](#profiles) · [Your tabs come back](#your-tabs-come-back) · [Start over](#start-over) |
| **[8. Shortcuts and settings](#shortcuts-and-settings)** | [The command palette](#the-command-palette) · [Keyboard](#keyboard) · [Language and theme](#language-and-theme) |

> The guide is also available as a **[page](https://timpan8.github.io/CSV-Tool/guide/?sprak=en)** — sidebar, search box, Swedish/English switch and screenshots that enlarge on click. After a clone, `docs/guide.html` opens straight from disk.

> **New here?** Read [Getting started](#getting-started) and [What the screen looks like](#what-the-screen-looks-like), then the section that answers your task. The guide is made to be looked things up in, not read front to back.

> The interface switches between Swedish and English with `SV | EN` in the top-right corner. **Only the labels change language, never what the tool does:** sorting still follows Swedish rules (å ä ö after z), numbers are still written `1 240,50` and the date tool still reads `augusti`. The screenshots below are from the English interface.

---

## Getting started

![The empty state with the buttons for opening a file or an example](bilder/en/tomt-lage.png)

Drop a file anywhere in the window, or click **Choose file…**. To just try it out there is **Open example file** — sixteen rows of deliberately messy Swedish data, so every tool has something to bite into — and **Open two files to merge**, which opens a customer list and an order list that belong together.

Two things are worth knowing before you start:

- **Nothing leaves your computer.** The file is opened in the browser and stays there. The page is not even allowed to make a network request.
- **Nothing changes without you seeing the result first.** Every tool shows counts and examples before it runs, and `Ctrl+Z` brings it back.

### What the screen looks like

![The whole window with the example file open](bilder/en/oversikt-app.png)

1. The **app bar** at the top carries the file's errands: open, profiles, export. Far right sit the language switch and the cog.
2. The **tab bar** — one tab per open file, each with a checkbox. Tick two tabs and the [job cards](#the-job-cards) appear for what can be done with two files.
3. The **editing bar** — undo and redo, then what changes the view (sort, filter, duplicates), then the tools (tools for the column, clean, memory), and last what answers questions about the file (summarise, overview).
4. The **table** takes the rest of the window. Every header has a **column menu** (`⋮`), and it is the way in to most things that concern a column.
5. The **panel** on the right exists only when you have opened something: a tool, the filter, the sort. Close it and the table has the full width again.
6. The **status bar** at the bottom: row count, sorting, a quick sum of the selection, and **● All local**.

### Narrow windows

![A narrow window: the table takes the full width and the tool sits as a drawer over it](bilder/en/smalt-fonster.png)

If the window is narrower than 1100 pixels — half a screen, or a small laptop — the panel does not sit beside the table but as a **drawer** that slides in over it when you open a tool. The cross, `Escape`, **Cancel** or **Apply** closes it, as usual.

The app bar and the editing bar scroll sideways when they do not fit. Drag the window wide again and the panel stands beside the table as before.

---

## Opening and exporting

### Open a file

![The import dialog with guessed encoding and delimiter](bilder/en/import.png)

Opens CSV, TXT, TSV and Excel (`.xlsx`). Several files at once become several tabs.

1. Drop the file in the window, or **Open** in the app bar.
2. If the file is straightforward it opens at once, and the notice says what was guessed: delimiter and encoding. **Change…** in the notice opens the dialog anyway. If the file has something worth remarking on — an empty row, a broken row, characters that do not look right — the dialog is shown first, with the guess and a preview.
3. Change anything it guessed wrong, and **Open the file**.

- If the file has Swedish characters, the dialog says outright whether they look right. If they do not, try another encoding.
- Broken rows, duplicate headers and Excel's `sep=;` line are reported instead of quietly disappearing.
- An Excel workbook with several sheets lets you pick a sheet. Dates become `YYYY-MM-DD` and numbers get the decimal separator you choose.

### Export

![The export dialog with format and row choice](bilder/en/export.png)

1. **Export** in the app bar, or `Ctrl+S`.
2. Choose a format: **Excel file (.xlsx)**, **CSV, Excel-friendly**, **CSV, comma + UTF-8** or **CSV, custom**.
3. Choose whether **all rows** or only the visible ones go along, and whether hidden columns follow.
4. **Export**.

- Excel is the default: it is the only format that both keeps `01234` as `01234` and writes number columns as real numbers, so that `SUM` works.
- With **CSV, custom** you control delimiter, encoding, BOM and line endings separately.

### Paste as a new file

If you have copied a whole table from somewhere else, `Ctrl+Shift+V` opens it as a tab of its own instead of typing it into the table you are in.

- `Ctrl+C` copies the selection as TSV, which is what Excel understands. `Ctrl+V` pastes TSV or CSV.
- If what you paste is bigger than the selection, the tool asks whether to add room, cut it off, or open it as a file of its own. It never cuts off silently.
- Pasted tabs are called `Pasted 1`, `Pasted 2` and so on, so two pasted tabs can be told apart.

### Rename a file

![The tab bar with the name field open](bilder/en/flik-byt-namn.png)

The tab's name is the file's name: the export suggests it, and the Excel sheet is called that.

1. Double-click the tab's name, type the new one and press `Enter`. `Escape` cancels.
2. Or right-click the tab → **Rename…**, or search for *rename the file* in the command palette.

- If the name collides with another open tab it gets a running number, like `customers (2).csv`.
- The name is appearance, not data: it does not go into the undo history, but it is kept until next time.

---

## The table

### The column menu

![The column menu with sorting, filter, tools and More](bilder/en/kolumnmeny.png)

Click `⋮` in a header, or right-click it. The menu is short on purpose: what you do often is right there, the rest sits under **More**.

| Item | Does |
| --- | --- |
| **Sort A→Z · Z→A** | Sorts on the column. The direction is worded for the type: *smallest first*, *oldest first*. |
| **Filter on the column…** | Opens the filter panel with a rule on the column ready to fill in. |
| **Tools for the column…** | Opens the [tool panel](#tools-for-the-column) for the column. |
| **Rename…** · **Hide the column** · **Delete the column** | What they say. `F2` in the header renames. |
| **More ›** | Add as a sorting level, Group by the column, Show rows that cannot be parsed, Show hidden columns, Duplicate, Insert empty column, Add column with running number, Move, Fit width to content, Column colour, Colour every cell. |

- **Hidden columns**: as soon as something is hidden, the button **Hidden columns (N)** appears in the editing bar, with one row per column and **Show all**. The same is under **More → Show hidden columns (N)** in the column menu, and in the [Column overview](#column-overview) a click on a hidden column shows it again.
- Right-clicking a **cell** gives the cell menu: colour, filter on that very value, the tools for the column, and **Row** with insert, duplicate and delete.
- If you select several columns (shift-click the headers) the cell menu applies to all of them: **Merge the N columns…** or delete them in one go.

### Sort

![The sort panel with two levels, one of them on colour](bilder/en/sortera.png)

Multi-level sorting with Swedish order: `Öberg` after `Zetterlund`, and `Kund 2` before `Kund 10`. First by one column, then by another — and a level can go on the cells' colour instead of their value.

1. Click a column header. Shift-click the next header to add another level. The column menu has the same thing as **Sort A→Z**, **Sort Z→A** and **More → Add as a sorting level**.
2. For more options: **Sort** in the editing bar, or a click on the **Sorted:** chip in the status bar. The panel shows the levels in priority order, with the direction in words — *smallest first*, *oldest first*, *A→Z*.
3. Choose **By: Colour** on a level to sort on the cells' colour. Move levels with ↑ and ↓.

- Rows that are equal on level 1 are ordered by level 2, and so on.
- Number columns sort numerically and date columns as dates, however they are written. Empty cells always go last, in both directions; a level on colour puts the uncoloured last for the same reason.
- If you fix a cell after sorting, the row stays under the cursor. The status bar offers **Sort again** when you are done.
- A sort you want in the next file too is saved with **Save the sort in Memory…** at the bottom of the panel. See [Memory](#memory).

### Colour

![The table with coloured cells and a coloured column header](bilder/en/farg.png)

Seven colours to mark with: cells, rows or a whole column. The colour is a mark for the eye — and something to sort on.

1. Select the cells, right-click → **Colour** and pick one. **Remove colour** takes it away.
2. Right-click a row number → **Colour the row** for the whole row.
3. Column menu → **More → Column colour** gives the header a colour, as a label for finding the column. **Colour every cell** sits next to it.

- Cell colour is an undo step and goes along in the Excel export as a fill. A CSV has no room for colour, and the export dialog says so.
- The colours are still there when you open the page next time, and follow when rows are fetched into another file or split into rows.
- **Sort** can order the rows by colour, and [Compare](#compare) colours the differences for you.

### Filter

![The filter panel with a rule on Ort](bilder/en/filter.png)

A filter is a list of rules. Each rule can be switched off without being removed.

1. **Filter** in the editing bar → **＋ Add rule**. Quicker: column menu → **Filter on the column…**, or right-click a cell → **Filter on “the value”**.
2. Choose column, operator and value. The rules show as chips above the table.
3. Choose whether **all rules must match** or **any one is enough**.
4. **Turn off the filter** in the panel footer, or **Clear the filter** in the row above the table, shows all rows again. **Close** leaves the filter as it is.

- The operators follow the column's type: size comparisons and `between` exist only on numbers and dates.
- **Show the rows the filter hides instead** inverts the selection — the easiest way to discover you have filtered out the wrong things.
- When the selection is right, **Make the selection permanent** does just that: keep only the visible rows, or delete them. Both can be undone.
- An empty cell only matches `is empty`. It is not “not Malmö”, it is unknown.
- A filter you use every month is saved with **Save the filter in Memory…** at the bottom of the panel. See [Memory](#memory).

### Duplicates

![The duplicates panel with Namn and E-post as the key](bilder/en/dubbletter.png)

Finds rows that are equal in the columns you choose — almost always what you want, since two records about the same person tend to differ on a running number or a date.

1. **Duplicates** in the editing bar. The panel starts with the numbers: how many groups, and how many rows a cleanup would remove.
2. Under **Rows count as the same when they match in** the columns stand as chips. Click away what is allowed to differ — the running number, the date — until the groups are the ones you mean.
3. **Show** switches between all rows and only the duplicates, grouped with a line between them. The duplicate view only lives while the panel is open: **Close**, the cross, `Escape` or a click on **Duplicates** again shows the file as usual (the key stays for next time). While the panel is up, a row above the table has **Turn off the duplicate view**; the same button is in the panel footer.
4. Choose which row stays and **Delete**.

- **More options** holds **Ignore** UPPERCASE and extra whitespace when comparing, and **When removing, keep** the first or the last row **in file order**, not in the order you happen to be looking at.
- If the rows differ outside the key, the panel says so, so that you do not throw away a row that carried details the other one lacks. Click the ring by the row number for the row that should stay in each group.
- **Similar columns** further down lists columns that mostly have the same values as another — usually the same field twice. **Put next to it** places them side by side, and **Colour in the table** gives each pair its own tone in header and cells.
- The headers carry small marks on their own: `N× duplicate` on a column that ought to be unique but has repeats, and `≈` on a column that resembles another. The mark is a button. If you would rather not see them, **Marks in the headers** is in the settings.

### Search

![The search bar with a match counter](bilder/en/sok.png)

`Ctrl+F` searches accent-insensitively: `oberg` finds `Öberg`. Matches are highlighted and counted.

### Undo and redo

`Ctrl+Z` undoes, `Ctrl+Y` redoes — everything. The buttons on the far left of the editing bar do the same, and the number on **Undo** says how many steps there are to go back.

A tool run over several columns is undone as a single step.

---

## Cleaning and rewriting

### Tools for the column

![The tool panel for a date column, with what fits at the top](bilder/en/kolumnverktyg.png)

The tools that rewrite values are gathered in one panel per column, with what fits the column's content at the top.

1. Column menu → **Tools for the column…**, or **Tools** in the editing bar for the column you are in. Right-clicking a cell has the same item.
2. At the top sits **Fits this column**: the tool that has read the content and has something to say — *14 of 16 can be read as dates, in 4 formats*. The rest stand in groups: **Rewrite the values** (Dates, Numbers, Phone numbers), **Split and merge** (Split the column, Split into rows, Merge columns), **New columns from this one** (Email → name, Build column from template, Calculate) and **Replace** (Find and replace).
3. Click a card and the tool opens in the same panel.

All the tools work the same way: they draw the proposal in your own cells while you set things up, and change nothing until you click **Apply**. `Only changed` and `Only problems` filter down to just those rows. `Ctrl+Z` brings it back.

Dates, numbers, phone numbers and find & replace run over **the whole selection**: select twelve month columns with shift-click on the headers, right-click and run once.

### Clean

![The clean panel for the Status column, with the number of cells per action](bilder/en/stada.png)

What usually needs doing to text before it can be compared: whitespace, case, empty rows. **Clean** in the editing bar.

1. Choose **What is cleaned**: the whole file, or the column you are in.
2. Each card says how many cells it would touch. What would change nothing is shown as *clean* and cannot be ticked.
3. Tick what you want done, read **How it turns out**, and **Clean**.

| Card | Does |
| --- | --- |
| Trim whitespace | Removes whitespace first and last |
| Collapse double spaces | Several spaces become one |
| Remove invisible characters | Zero-width characters, hard spaces, decomposed letters |
| UPPERCASE · lowercase · Capital First Letter | Changes case — Anna-Lena and O'Brien survive. Per column only. |
| Delete completely empty rows · columns | What has nothing in it at all |

- Rows and columns that sit in [Memory](#memory) and exist in this file stand under **From Memory**, pre-ticked.
- The whole cleanup is one undo step.

### Dates

![The date tool with the format inventory](bilder/en/datum.png)

Rewrites mixed date formats into a single one.

1. Tools for the column → **Dates**.
2. The panel lists the formats the column actually contains, with counts and examples from your file.
3. Choose **Rewrite to**, e.g. `YYYY-MM-DD`. The table shows `before → after` at once.
4. **Apply**.

- `03/04/2026` can be 3 April or 4 March. The tool looks for evidence in the column first and asks only when there is none.
- Excel dates left as serial numbers (`45231`) are only interpreted if you tick it.
- Tick **Put the result in a new column** if you want to keep both `2026-08-27 12:55` and `2026-08-27`.
- Rows that cannot be parsed can be left as they are, written `INVALID` or emptied — you choose.

### Numbers

![The number tool with amounts being stripped](bilder/en/tal.png)

Turns text that looks like numbers into real numbers.

1. Tools for the column → **Numbers**.
2. Choose **decimal comma** or **decimal point**, and how many decimals.
3. **Apply**.

- Strips `kr`, `%` and thousands separators, and reads the bookkeeping forms `(1 240,50)` and `1240–` as negative numbers.
- The dot's ambiguity is handled like the dates': is `1.234` a decimal or a thousand? Evidence first, then ask.
- The column becomes typed as number, so sorting goes the numeric way and the Excel export writes real numbers.

### Phone numbers

![The phone tool normalising numbers](bilder/en/telefon.png)

Normalises phone numbers so that they can be compared between files.

1. Tools for the column → **Phone numbers**.
2. Choose which country numbers without a country code belong to.
3. Choose `+46701234567` or `0701234567`, and **Apply**.

- No pretty grouping with spaces — the area code's length varies, and a guess that goes wrong looks plausible.

### Email to name

![The email tool picking out first and last name](bilder/en/epost.png)

Picks name and domain parts out of an address, as **new** columns alongside.

1. Tools for the column → **Email → name**.
2. Choose what you want under **Take**: first name, last name, both as separate columns, `First Last`, domain, domain without TLD, or TLD.
3. **Create the column**.

- Role addresses like `info@` do not become people.
- Å, ä and ö cannot be recovered from an address. The panel says so outright.

### Split a column

![The split tool with ghost columns in the table](bilder/en/dela.png)

Splits a column into several new ones. The new columns are drawn as ghost columns with a dashed border before they are created.

1. Tools for the column → **Split the column**.
2. Choose where the split happens: **at every**, **at the first**, **at the last** occurrence of a character, or **after a number of characters**.
3. Choose the character and the number of new columns, and click **Create 2 columns**.

- **At the last** space keeps double names together: `Anna Karlsson` and `Carl-Johan Nilsson` split alike.
- What does not fit ends up in the last column instead of disappearing. The panel warns when that happens.

**By a pattern** is the fifth way, and it is the template backwards. Write the value as it looks and put braces around what you want to pick out:

| Pattern | `last1 first1 <last1.first1@example.com>` becomes |
| --- | --- |
| `{Name} <{Email}>` | Name = `last1 first1` · Email = `last1.first1@example.com` |

The text between the braces is the delimiters, and every brace becomes a column with its own name. That the closing text has to sit at the end is what strips the `<>` for free — no regular expression needed.

- A value that does not match the pattern gives empty cells and counts as a problem. **Only unmatched** filters down to just those, and the source column stays untouched, so nothing is lost.
- Delimiters inside are searched from the left, just like **At the first**.

### Split into rows

Splits a column vertically instead of horizontally: one row per part. Addresses pasted from Outlook sit as `a <x@y>; b <z@w>; c <q@r>` in a single cell, and they are not three fields on one person — they are three people.

1. Tools for the column → **Split into rows**.
2. Choose at which character, and click **Create new tab with 48 rows**. The count is on the button.

- The result is a **new tab**. The original tab is not touched, and the other columns' values follow down onto the new rows.
- The split goes on **what you see**: if you have filtered, those are the rows that are split, and the panel says so.
- A cell without the delimiter gives an unchanged row. No row disappears because a cell was empty.
- The other way round there is **Group and summarise** with the calculation *list*, which lines up the group's values on one row. It cuts at 50 values and writes out how many more there were, so a cut list never looks like a complete one.

If you paste the list as a file of its own, the import guesses semicolon — the right guess for a CSV, the wrong one for an address list where the semicolons separate *people* and not *fields*. Choose **Pipe** in the import dialog, and the row holds together. That is the only place the choice can be made: afterwards it is already split.

### Build column from template

![The template tool building a new column](bilder/en/slaihop-kolumner.png)

Builds a new column from a template. Two things in one: the template merges columns, and it puts a structure around every value.

- **The template you last ran stays.** The field is pre-filled with it, and below it sits **Recently used** — the eight latest as clickable buttons. The list is kept in the browser and survives a reload; *Start over* empties it. If the latest one mentions a column this file lacks, it is not filled in, but it remains as a button.

1. Tools for the column → **Build column from template**.
2. Write the template, e.g. `{First name} {Last name}` or `('{Username}'),`. **Add column** inserts a name for you.
3. **Create the column**.

Everything outside the braces comes along as written, so the template builds a line of SQL, a PowerShell array or a JSON list just as readily as a full name.

- Column names that do not exist are reported as an error instead of quietly becoming empty.
- **Tidy gaps after empty values** removes the double spaces that otherwise appear when a field is empty.

**The first and the last row can look different.** A SQL list needs `('Anna'),` on every row except the last, which should lack the comma. Tick **The last row should look different** and the field is filled with the main template, and you change only the ending. The box **How it turns out** shows the first, middle and last row from your own file, so the exception is visible without scrolling to the bottom.

First and last row are counted in **the order you see now**. That is the same order `Ctrl+C` copies, which is the whole point: a physical interpretation would have put the comma on the last copied row.

**The column remembers its template.** With **Remember the template for the column** ticked, the header gets the `template` mark. The column is **never** recalculated by itself — but when the sources have changed the mark turns yellow and the status bar offers **Update**, just as *Sort again* does for a sorted list. The update is a single `Ctrl+Z`.

- The column menu has **Update from the template**, **Change the template…** and **Switch the template off** when the column has one.
- **A switched-off template is not thrown away.** The mark fades to a dashed border, the status bar goes quiet, and the column stops following its sources — but the template is still there. **Switch the template back on** in the column menu brings it back, tomorrow too, and after a reload too. `Ctrl+Z` only helps those who notice the mistake at once.
- If you rename a source column, the template follows, in the same undo step.
- If you delete a source column, the mark says so instead of the column filling with half values. `Ctrl+Z` brings it back to life.

### Merge columns

The same tool as the template, but for the most common case: two or more columns that should become one.

1. Select the columns with shift-click on the headers, in the order they should be joined.
2. Right-click → **Merge the N columns…**, or **Tools** in the editing bar → the **Merge columns** card.
3. The template is pre-filled with the columns. Choose what goes between them — space, comma, hyphen, nothing or your own — and **Create the column**.

- The source columns stay. Delete them afterwards if you do not want them, or hide them.
- If the result needs to look different for empty fields or on the last row, the tool has the same options as [Build column from template](#build-column-from-template).

### Calculate

![The calculate tool with a formula](bilder/en/rakna.png)

A new column from a formula.

1. Tools for the column → **Calculate**.
2. Write the formula, e.g. `{Qty} * {Price}`, `ROUND({Amount} * 1,25; 2)` or `{End} - {Start}`.
3. Choose decimals and decimal separator, and **Create the column**.

- Four operations, parentheses and the functions `ROUND`, `ABS`, `MIN`, `MAX`. The error in the formula shows while you type.
- Numbers are written as in the file: `1 240,50` works as well as `1240.5`.
- A date column counts as days, so `{End} - {Start}` gives the difference in days.
- Empty cells, text that is not a number and division by zero give **empty, not zero**. A gap can be seen; a wrong zero cannot.

### Find and replace

![Find and replace with literal search](bilder/en/ersatt.png)

1. Tools for the column → **Find and replace**.
2. Type what to find and what it should become.
3. **Apply**.

- Literal search is literal: `1.5` does not match `125`.
- Tick **Regular expression** for patterns. The error shows while you type.
- **Whole cell** only replaces when the whole value matches, not part of it.

---

## Summarising and analysing

### Group and summarise

![The grouping dialog with sum per city](bilder/en/gruppera.png)

*Sum of Amount per City*, *number of orders per customer*, *first and last date per project* — one row per group.

1. **Summarise…** in the editing bar, or column menu → **More → Group by the column…** with the column already chosen.
2. Choose the columns to **group by**.
3. Add the calculations: row count, sum, average, smallest, largest, filled count, unique count, first, last or the values listed.
4. The box **How it turns out** shows the result while you set it up. **Create the tab**.

- The result is a **new tab**. The original is not touched.
- Grouping goes on **what you see**: if you have filtered to 2024, the sum is 2024's sum.
- A sum without readable numbers becomes **empty, not zero**.
- Rows lacking a value in the grouping columns are not counted in any group — they are reported, and **More options** lets you include them as a group of their own.

### Column overview

![The column overview with one row per column](bilder/en/kolumnoversikt.png)

Answers the question you ask before you start: *what kind of file is this?*

1. **Overview** in the editing bar.
2. One row per column with type, fill rate, unique values and problems. Hidden columns are listed too, marked as hidden, and can be shown again from here.
3. Click a suggestion on the right — the right tool opens on the right column.

---

## Multiple files

### The job cards

![The job cards above the table when two tabs are ticked](bilder/en/jobbkort.png)

Open the files as separate tabs, and **tick two of them** in the tab bar. Four cards appear above the table, one per job:

| Card | Does |
| --- | --- |
| **Fetch columns** | Adds details from one file to the other, row by row, matched on a key. Like `VLOOKUP`, but with the answer key visible. |
| **Update from file** | Writes new values from one file into the rows that already exist in the other, matched on a key. Only what differs is changed. |
| **Compare** | Puts columns against each other and says what is equal, what differs and what is missing. |
| **Stack rows** | Puts the files on top of each other into one list, with or without a template that decides the shape. |

- The cards follow you into the view, so you can see which job you are in and switch without leaving. **‹ Back to the table** closes the view; the settings stay.
- With a single file open you reach the jobs through the command palette: *Merge with another file…*, *Update from another file…*, *Compare with another file…*.
- Every job ends in the same choice, **Result**: **New file** (the default — the files are not touched) or **In the file** — the button carries the file's name — where the answer is written into the file you started from as an undo step. And before you choose there is always [Preview](#preview).

### Fetch columns

![Step one of Fetch columns: the rule, the three numbers and how the rows pair up](bilder/en/slaihop.png)

Three steps, and you see the numbers change while you set things up. Step one answers **which rows belong together**.

1. At the top stands which file is the **base** and which one it is **fetching from**. **⇄** swaps sides.
2. The **rule**: one column pair, `Namn = Name`. The tool has already tried the columns against each other and chosen the pair that gives the most matches, and says why. Change it freely, or **Add another pair** if the same person has to match in two ways.
3. **Comparison** says how the values are judged: plain (ignores case and whitespace), exact, without å ä ö, digits only, email against name, or name against first + last name. **Empty keys never match.**
4. Read the three boxes: how many rows **find their row**, how many are **missing** in the other file, and how many **exist only** there. **Deal with them ›** on a box opens [Work through the rest](#work-through-the-rest) for just those rows; the checkbox **Bring them along anyway, as rows of their own at the end** includes the other file's leftovers.
5. **How they pair up** shows the pairs row by row, and **Look in the files** at the bottom shows the first rows from both. Click a header there to use the column in the rule.
6. **Next: what to fetch →**.

- If a row matches several, the panel says so, and you choose: take the first, one row per match, or leave empty.
- **Other pairs that were tried** shows what else could have been the key, with its number of matches.

### What is fetched

![Step two: the columns to take as chips, and a file sample with the fetched columns](bilder/en/slaihop-steg2.png)

Step two: **which columns** should come along from the other file.

1. The columns stand as chips, ticked by default. Click to leave out or add. The key column is locked — it always comes along when the rows from both files are included.
2. **Which rows come along**: only the base's rows, or all rows from both files.
3. **More options** has a **name prefix** for the fetched columns, handy when both files have a column with the same name.
4. The file sample on the right shows what the base looks like with the chosen columns. **Next: see the result →**.

### The result of the fetch

![Step three: the result row by row, and the buttons for running](bilder/en/slaihop-resultat.png)

Step three shows **How the result turns out** as a table — rows that found their partner, with the fetched columns filled in, and rows that did not, with empty cells.

1. Read the line at the bottom: *The result gets N rows.*
2. Choose **Result**: **New file** or **In the file**.
3. **Fetch the columns**.

- The result gets a **Match** column: `match`, `no match`, `several matches` or *only in the other file*. It makes the unmatched rows filterable afterwards.
- **← Back** goes to the previous step with everything kept. **Work through the rest…** opens the workbench for the rows left over.

### Preview

![The preview: the whole result as a table, without anything being saved](bilder/en/forhandsgranska.png)

**Preview** sits in the footer of all three jobs. It shows the **whole** result as a table, not just the first rows — and saves nothing, neither in a new file nor in the one you started from.

- Scroll, read, look for the row that looks wrong. **‹ Back to the settings** takes you back with everything kept.
- If it is right: run the job from the settings as usual.

### Work through the rest

![The workbench with leftover lists and a bench](bilder/en/verkstad.png)

For the rows that were left over. A fetch never ends at a hundred per cent.

1. **Deal with them ›** on one of the boxes in step one, or **Work through the rest…** in step three. If you come back later there is **Continue** in the status bar and `⟡` on the tab.
2. Three numbers at the top: how many still find their partner, how many are **left to look at**, and how many match several rows and need a choice.
3. The unmatched rows sit as two lists. Click a row in each and compare them field by field on the **bench**, and **Pair up**.
4. **Try another column or similar rows** unfolds a new attempt: another column in each file, or fuzzy similarity, and **Run a round**. Whatever then finds its partner disappears from the lists.
5. **Write off everything that is left** when the rest should not come along. **Merge** writes the result.

- **Fuzzy similarity** exists only here, never over the whole file. The score is shown as two numbers — spelling and order — so that it says *why*.
- The leftover list distinguishes a row without a partner, a row whose key is empty, and a row that matches several and needs a choice. The rows that were left over are also marked in the table, so you can see them there.
- The work survives closing the view and reloading the page. **Export the leftover lists** gives one CSV per file to pass on. **Throw the work away** starts over.

### Stack rows

![Stack rows, step by step: the main file's columns on the left and the other file's tiles on the right](bilder/en/kombinera.png)

Puts files **on top of each other**. Twelve monthly files, three salespeople's customer lists — the same kind of data, but the headers are named differently.

1. On the left stand **Files to stack** — tick the ones that should go in — and **Rows to include**: all, or only the ones shown now.
2. The **Step by step** view is the default. It takes one file at a time against the **main file**: the main file's columns stand as rows, and the other file's columns as tiles to drag to the right row. Equal names and equal content are already paired; **Auto-match** pairs the rest.
3. Below stands **This is what the files look like**: the first rows from each file, with ✓ on the columns that are linked.
4. **Next: what was left over ›** when there are more files. When everything is decided: **Combine the rows**.

- Headers lie: `Contact` can be a name in one file and an address in the other. That is why one of the column's values stands under every name.
- A column that exists only in some files needs a **decision**: **Include** (empty where it is missing) or **Skip**. **Include all** and **Skip all** take them in one go.
- **Column with the source file's name** comes along by default, since the row number starts over for every file.
- The result is a **new tab** unless you choose **In the file**.

### The list and the map

![The list view in Stack rows: one row per target column, grouped by what needs a decision](bilder/en/kombinera-lista.png)

**View** switches between three ways of seeing the same linking. Pick the one that fits how you think.

- **List**: one row per target column, grouped into **Needs a decision**, **Decided** and **In all files**. Click the name to open the row and choose a source column per file, a **default value** for the files that give nothing, or **Same column as…** if two target columns mean the same thing.
- **Map**: tiles per file that you drag to the right row. Good when you want to see everything at once.
- **Step by step**: one file at a time against the main file, as in [Stack rows](#stack-rows).

A default value only fills the files where the column is **missing** — a cell that exists but is empty is never touched.

### A template decides the shape

The same job, but the shape comes from a **template file**: a document with headers only, which decides which columns the result has, what they are called and in what order they come.

1. Under **Shape of the result**, choose **A template**.
2. **Open template file…**, or try it with **Example template**. The template opens as a tab of its own and stands as the **Target shape**.
3. Point out where every target column should take its value from, and **Combine the rows**.

- Example rows in the template never come along, but are shown as a hint.
- Columns that exist in the files but not in the template are not thrown away quietly — they are asked about.

### Compare

![The compare view with two column pairs, the settings and the differences](bilder/en/jamfor.png)

Puts one column against another — in two files, or in the same file — and says per row what is equal, what differs and what is missing. The answer is written as colour in the cells, as a result column, or both.

1. At the top stands which files are compared. Choose others in the dropdowns; the same file twice compares two columns in one file.
2. **Columns being compared**: **＋ Add a pair** and click a column in each file, or **Auto-match** to pair columns with the same values or similar names. Each pair is judged on its own, and has its own way of comparing: plain, exact, without å ä ö or digits only.
3. **Settings**: **Rows meet** row by row (row 1 against row 1, in the order you see the rows) or *exists anywhere* (every value is looked up anywhere in the other column); **Colour the cells**; **Result column** in the left file, in both, or none.
4. The counters on each pair — *equal*, *differ*, *missing* — and the **Differences** list update while you set things up. **Compare** writes the answer.

- Row by row goes on what you see: sort both tabs on the same key first, so the right rows meet.
- Equal is coloured green, differs red and missing orange. Equal is off by default — it is the differences you are looking for.
- The result column contains `equal`, `differs`, `missing` or `both empty`, can be filtered on, and sorts from equal to missing. In lookup mode the number of matches is included.
- With **New file** colour and column are written into a copy; with **In the file** into the tabs themselves, and `Ctrl+Z` there brings both back. The notice after the run has an **Undo** that reverts everything.
- **Classic** at the top right is the older view with dropdowns and checkboxes. The same comparison, a different shape.

### Update from file

![Update from file with the key, the columns being updated and the changes](bilder/en/uppdatera.png)

A list you work with, and a newer file with current values for some of the rows. The tool writes the new values into the rows that already exist, matched on a key, and touches nothing else.

1. At the top: which file is **the list** and which it is **updated from**. **⇄** swaps them.
2. **Rows belong together when they agree in**: the key, such as `Username = Username`. The proposal is the pair that gives the most matches. The counters say how many rows find their row, how many are missing from the update (they are left alone) and how many exist only in the update.
3. **Columns being updated**: `End date ← End date`. Columns with the same name are proposed. Each pair shows how many cells change and how many are already equal.
4. **The changes** lists every cell that would be written, with the key, the column, before and after. **Update N cells** writes them.

- An empty value in the update does not clear the cell unless you tick it: empty in an export more often means unknown than deleted.
- The changed cells are coloured yellow so they can be found afterwards. The tick can be turned off.
- Rows that exist only in the update are skipped by default, or added at the end of the list with the key and the updated columns filled in.
- If a row matches several rows in the update, the first is used, and the counters say so.
- **New file** writes to a copy; **In the file** writes to the list itself, as a single `Ctrl+Z`.

---

## Keeping your work

### Memory

![The memory panel with one rule: delete the column Postnr](bilder/en/minnet.png)

The same export file arrives every week, and the same column has to go every time. Memory is the list of such things — and it only learns when you tell it to.

1. Switch it on under **Memory** in the settings, or the first time the notice asks.
2. Do what you usually do: delete a column or a row, move a column, run a tool. The notice gets the button **Remember?** — press it, and it is in Memory.
3. The next file that has the column gets it suggested under **From Memory** in the [Clean](#clean) panel, pre-ticked. Tools you have asked it to remember run as soon as a file with the column opens, with a notice saying what was done and an **Undo**.

- **Memory** in the editing bar opens the panel: the rules in groups (rows, columns, position, tools, quick picks, names), **Run now in the file** to run a rule without saving it, and **Forget** to remove one.
- A filter or a sort you use every time is saved as a **quick pick** with **Save … in Memory…** at the bottom of the respective panel, and is switched on in the next file with the same columns.
- Is the column called something else in the next file? Under **Missing in the file** the panel asks *Is it called something else here?* — one click per new name variant, then it is recognised everywhere.
- Should the column always be *renamed*, like **Users** to **Användare**? Rename it in the column menu and press **Remember?** in the notice, or add the rule **Rename column** in the panel. The rename happens automatically when a file with the old name opens, or stands as a suggestion under Clean if you prefer. *Same column, different names* changes nothing in the file: it only teaches Memory that the names belong together.
- You can have several memories, one per supplier of files: **New…** at the top of the panel. Every memory takes a **fingerprint** of the column names, so that it only suggests itself in files that resemble the one it learned in.
- **Save to file** and **Load file…** move a memory to another computer. A switched-off memory suggests nothing and learns nothing, but the rules stay.

### Profiles

![The profile dialog with the steps from this file](bilder/en/profiler.png)

The same export file arrives every month, and the same ten operations need doing again. A profile is the list of those operations, in order.

1. **Profiles…** in the app bar.
2. The dialog shows what you have done in this file. **Save as a profile** with a name.
3. Open next month's file and press **Run** on the profile.

- Columns are matched by **name**, since a column id means nothing in another file. If a step cannot find its column, it says so.
- Only what can be repeated is included. A hand-edited cell or a deleted row points at that file's rows and is greyed out with its reason.
- After the run it says step by step what happened. `Ctrl+Z` goes back one step at a time.
- **Save to file** if the profile should travel somewhere else.
- The difference from Memory: a profile is a **sequence** you run with one press, Memory is **individual rules** that suggest themselves when they fit.

### Your tabs come back

The files you have open are kept in your own browser — with sorting, filter, duplicate view and selection — and come back the next time you open the page. A closed tab is forgotten at once.

- **The undo history does not come along.** The tool tells you so when the tabs come back.
- **Forget saved files** in the command palette empties what is saved but leaves the tabs standing.

### Start over

![The start-over dialog with what is saved](bilder/en/borja-om.png)

When you are done: click **● All local** in the status bar.

1. The dialog lists what there is — open files with row counts, work begun in the workbench, and how many bytes the browser has saved.
2. Files with changes that have not been exported are listed separately.
3. **Clear everything.** The page reloads.

This is one of the few actions that **cannot** be undone.

---

## Shortcuts and settings

### The command palette

![The command palette with the search field](bilder/en/palett.png)

`Ctrl+K` opens the palette. It is the way for anyone who knows *what* they want to do but not where the button is.

- The search is literal and accent-insensitive, and also finds Swedish: `ångra`, `slå ihop`.
- The column commands apply to the column the cursor is in, and show the column's name.
- From here you also reach what has no button: *Paste as a new file*, *Forget saved files*, and the multi-file jobs when you only have one file open.

### Keyboard

| Shortcut | Does |
| --- | --- |
| `Ctrl+K` | The command palette |
| `Ctrl+F` | Search |
| `Ctrl+S` | Export |
| `Ctrl+Z` · `Ctrl+Y` | Undo · Redo |
| `Enter` · `F2` · double-click | Edit the cell |
| `Shift`+arrow keys | Extend the selection |
| `Ctrl+D` | Fill down |
| `Delete` | Empty the selection |
| `Ctrl+C` · `Ctrl+V` | Copy · Paste (TSV, like Excel) |
| `Ctrl+X` | Cut |
| `Ctrl+A` | Select all |
| `Ctrl+Shift+V` | Paste as a new file |
| `F2` in the header | Rename the column |
| The menu key | Opens the menu at the selection |

### Language and theme

![The settings dialog](bilder/en/installningar.png)

Far right in the app bar: the language switch `SV | EN` and the cog, which opens the settings. `Ctrl+,` does the same. The choices take effect at once and are saved.

- **Theme** can follow the system, or be locked to light or dark.
- **Density** controls the row height in the table: compact shows more rows on screen.
- **Memory** on or off. See [Memory](#memory).
- **Marks in the headers** on or off: the small marks for repeats and similar columns.
- **Language** only changes the labels. Sorting is still Swedish, numbers are still written `1 240,50` and the date tool still reads `augusti` — otherwise the same file sorted in two languages would have given two orders.
- **Storage** says whether saving works, and has *Forget saved files* and *Start over…*. Under **About** is the version.
