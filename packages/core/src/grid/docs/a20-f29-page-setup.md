# GRID-A20-F29 Export page setup with headers and footers

Page size, margins, repeating headers, header and footer fields and a cover page for PDF, plus native print settings for Excel.

## API

PDF: `pdf.header` and `pdf.footer` are text templates with `{page}`, `{pages}` and `{date}` (`pdf.date`, default today, for deterministic output); `pdf.coverPage: { title, subtitle? }` adds a first page whose title is a heading in the tag tree. Column headers already repeat on every page (`repeatHeader`), and `pageSize`, `orientation` and `margins` are existing options.

XLSX: `xlsx.pageSetup: { size, orientation, margins (inches), repeatHeaderRows, header, footer }` writes native margins, paper, orientation, header/footer (`{page}` becomes `&P`, `{pages}` `&N`, `{date}` `&D`) and a `Print_Titles` name for the header rows.

Not included: images in headers and the per-page `pageTemplate` callback.
