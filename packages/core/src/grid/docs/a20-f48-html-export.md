# GRID-A20-F48 Standalone HTML export

Exports the current view as a self-contained HTML document or a table fragment with semantic markup.

## API

`grid.runExport({ format: 'html', output: 'string' | 'download' | 'blob', html: { styled, title, lang, fragment } })` or the `exportHtml(grid, { styled, output: 'file' | 'string' | 'tab', title })` helper. The document is self-contained: inline CSS using system colors (so dark mode works), no scripts, no links, no external requests. Markup: `<caption>`, `<thead>` with `<th scope="col">` and `colgroup` header cells with `colspan`/`rowspan` for grouped headers, group rows as `<tr class="group">` with a row header cell, subtotal and total rows with classes and `data-level`. Cell text follows the export value mode and is always escaped; HTML in cells is stripped to text by the export model.
