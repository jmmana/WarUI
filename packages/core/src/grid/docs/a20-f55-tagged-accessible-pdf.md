# GRID-A20-F55 Tagged accessible PDF export

Tagged PDF with table structure, title, language and a table summary; page furniture is marked as artifacts.

## API

`pdf.tagged` (default true) writes a structure tree: Document, Table, THead/TBody, TR, TH (with scope and spans for multi-level headers) and TD, in visual reading order. `pdf.title` and `pdf.lang` set the document title and language, `pdf.tableSummary` the table's `/Summary`. Repeated headers, footers, page numbers and watermarks are drawn as artifacts and are not part of the tree.
