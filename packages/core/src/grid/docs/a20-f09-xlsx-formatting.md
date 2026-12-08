# GRID-A20-F09 XLSX formatting

Options: `column.exportNumberFormat`, `column.exportWidth`, `xlsx.headerStyle` (style object or `bold`/`accent`/`subtle`), `xlsx.autoWidth` (`true` or `{ min, max }`), `xlsx.freezeHeader`, `xlsx.wrapText`, `exportCellStyle({ row, column, value })`.

Style object: `{ font: { bold, italic, underline, size, name, color }, fill: { color }, border: { left|right|top|bottom: { style, color } }, alignment: { horizontal, vertical, wrapText }, numberFormat }`. Colours are hex only (`#C00000`); named colours are ignored with an `invalid-color` warning.

Number formats: `0.00`, `#,##0`, `$#,##0.00`, `0.0%`, `yyyy-mm-dd`, `[Red]-0.00`, quoted literals such as `0 "kg"`. Invalid codes fall back to General with an `invalid-number-format` warning.

Auto width: longest line of any rendered value plus two characters, clamped to `min` (6) and `max` (60). `exportWidth` wins. Identical styles share one `cellXfs` entry. Do not rely on colour alone in exported reports.
