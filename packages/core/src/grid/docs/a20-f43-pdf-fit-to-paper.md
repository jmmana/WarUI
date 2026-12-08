# GRID-A20-F43 Fit-to-paper scaling in PDF export

Scales the PDF to the page width or by a fixed factor, with a minimum font size.

## API

`pdf.fit`: `width` (default) shrinks columns to the printable width; `none` keeps natural widths and applies `pdf.scale` (0.25 to 4) to font and columns, clipping or paginating columns that still do not fit; `page` is treated as `width` (whole-page fitting is not part of this release). `pdf.minFontSize` is the smallest body size: when fitting would go below it the export warns (`pdf-min-font-size`) and, with `horizontalOverflow: 'paginate'`, splits columns across pages at the normal size instead.
