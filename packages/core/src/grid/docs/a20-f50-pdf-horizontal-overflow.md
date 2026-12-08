# GRID-A20-F50 PDF horizontal overflow for wide grids

Splits wide grids across pages instead of shrinking them, repeating key columns.

## API

`pdf.horizontalOverflow: 'paginate'` splits columns across extra pages (rows run down within each column group) instead of shrinking them; `pdf.repeatColumns` (alias of `keyColumns`, default the first column) are repeated first on every horizontal page. A column wider than its share is capped and wrapped, with warning `pdf-column-shrunk`. The page order option (`acrossThenDown`) is not part of this release: pages go down, then across.
