# GRID-A20-F13 PDF export

`grid.runExport({ format: 'pdf', pdf })` writes a paginated PDF table with the dependency-free writer in `pdf-export.ts`. PDF is a regular entry of the export adapter registry (F23): it receives the normalized model (columns, header matrix, typed rows with display text), so scope, column selection, raw or formatted values (F05), grouped headers (F10), group and total rows (F11), locale (F17), events (F16) and every output target (F15) work as for the other formats. The `string` output is rejected because PDF is binary. `createPdf(table, options)` is the same writer for any table without a grid.

## Options (`pdf`)

| Option | Default | Meaning |
| --- | --- | --- |
| `pageSize` | `'A4'` | `'A4'`, `'A3'`, `'Letter'`, `'Legal'` or `[width, height]` in points |
| `orientation` | `'portrait'` | `'landscape'` swaps the sides |
| `margins` | `36` | points, a number or `{ top, right, bottom, left }` |
| `repeatHeader` | `true` | header rows on every page |
| `title` | export `title` | drawn on every page, `H1` and document title metadata |
| `footer` | none | footer text on every page |
| `pageNumbers` | `true` | `Page n of m`, localizable with `labels.page(n, m)` |
| `fitMode` | `'fitWidth'` | see below |
| `keyColumns` | first column | columns repeated on every page with `splitColumns` |
| `font` | Helvetica | one or more TrueType fonts, see below |
| `fontSize` | `9` | body size in points |
| `tagged` | `true` | tagged PDF with a table structure |
| `lang` | export locale | document language |
| `gridLines` | `true` | cell borders |
| `labels` | English | `noRows`, `continued`, `page(n, m)` |

## Layout model

1. The page box comes from `pageSize` and `orientation`; the body is the box minus `margins` and a footer band (when there is a footer or page numbers).
2. Each column's natural width is its widest header label or cell text at the body size (the first 1000 rows are measured), plus 3 pt padding per side, capped at 45 % of the body width.
3. The fit mode turns natural widths into one or more column chunks (below).
4. Rows are laid out per chunk, top to bottom: every cell wraps at spaces and around CJK characters; the row height is its tallest cell. A row that does not fit on the current page moves to the next one. A row taller than a full page is split line by line; the part on each page ends with a `continued on next page` marker (an artifact).
5. Every page starts with the title, then the header rows when it is the chunk's first page or `repeatHeader` is on. Group rows are shaded and bold with their label indented by outline level; subtotal and total rows are bold.
6. After layout the page count is known and the footer and `Page n of m` are drawn. The layout uses no clock, random value or environment input, so the same data and options always give the same pages and the same bytes.

An empty export is one page with the header rows and a `No rows` paragraph.

## Fit modes

```
fitWidth        all columns on one page width; widths and the font shrink together (font not below 55 %)
┌──────────────────────────────┐
│ A │ B │ C │ D │ E │ F │ G │ H│
└──────────────────────────────┘

splitColumns    overflowing columns continue on later pages; key columns repeat; down, then over
┌──────────────────┐  ┌──────────────────┐
│ A │ B │ C │ D │ E│  │ A │ F │ G │ H    │   pages 1..n: columns B-E for every row,
└──────────────────┘  └──────────────────┘   pages n+1..: columns F-H for every row

clip            columns that do not fit are left out (warning pdf-columns-clipped per column)
┌──────────────────┐
│ A │ B │ C │ D │ E│  F G H dropped
└──────────────────┘
```

## Text, fonts and license constraints

Without `font`, text uses the standard Helvetica and Helvetica-Bold faces, which every viewer has and which are not embedded; they cover WinAnsi (Latin-1 plus a few symbols). Characters outside it become `?` and the export warns `pdf-missing-glyphs`.

For other scripts pass TrueType fonts (`glyf` outlines; CFF `OTTO` fonts and `.ttc` collections are rejected with `PdfFontError` `unsupported-font`) as `{ data: ArrayBuffer | Uint8Array }`. Several fonts form a fallback chain per character, before Helvetica. Each font is subset (outlines of unused glyphs removed, glyph ids kept, layout and hinting tables dropped) and embedded as a `CIDFontType2` with Identity-H encoding and a `ToUnicode` map, so text can be searched and copied.

- Licensing: the application chooses and ships the fonts; WarGrid bundles none. Fonts whose OS/2 `fsType` forbids embedding (restricted license or bitmap-only) are rejected with `restricted-font`. Subset embedding is allowed by the SIL Open Font License used by the Noto fonts in the demo.
- Arabic letters take contextual presentation forms (isolated, initial, medial, final) and lam-alef ligatures when the font maps them. Lines are put in visual order with the Unicode bidirectional algorithm (implicit levels; no explicit embeddings or isolates); brackets mirror in right-to-left runs. Scripts that need OpenType shaping (Devanagari, Thai clusters and similar) are not shaped.
- In a right-to-left export (`localeDirection` of the locale is `rtl`) the column order is mirrored, start alignment is the right edge, the page number moves left and the viewer preference `Direction /R2L` is set.

## Tagged PDF (default)

The catalog has `MarkInfo /Marked true`, `Lang`, `ViewerPreferences /DisplayDocTitle true`, an XMP `dc:title` and a structure tree: `Document` > `H1` (title) and one `Table` per column chunk > `THead` / `TBody` > `TR` > `TH` (`Scope /Column`, `ColSpan`, `RowSpan`) / `TD`. Cell text is marked content linked through the parent tree; grid lines, shading, repeated headers, repeated titles, continuation markers, footers and page numbers are artifacts. Cells whose visual glyph order differs from the logical text (right-to-left or shaped) carry `ActualText` with the logical text. `tagged: false` writes an untagged file.

## Limits

- Content streams are not compressed.
- Image and HTML cells export their text value (tags stripped).
- The whole table is laid out in memory; very large exports belong to the streaming work of GRID-A20-F25.
- Watermarks, custom font families per column, PDF/UA validation and encryption are later features (F27, F37, F54, F55).
