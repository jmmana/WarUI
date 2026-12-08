# GRID-A20-F36 Cell notes in Excel export

Exports cell notes as native Excel comments, optionally without the author.

## API

`xlsx.notes: { include?, hideAuthor?, author?, getNote?({ row, column, rowIndex, value }) }`. `getNote` returns text or `{ text, author? }` for a cell (or nothing). WarGrid has no built-in note store, so the app supplies its notes through the callback.

- Notes are written as legacy comments (`comments1.xml` plus a VML drawing), which every Excel version shows as a red-corner note.
- With `hideAuthor` the author name is empty; `include: false` skips notes. Notes over 32,767 characters are cut.
- Only exported cells get notes: excluded columns are skipped.
