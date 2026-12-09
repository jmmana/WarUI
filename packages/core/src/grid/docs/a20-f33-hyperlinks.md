# GRID-A20-F33 Clickable hyperlinks in exports

Link cells become real Excel hyperlinks with separate display text; unsafe protocols are removed.

## API

Give a column `exportLink: { href(row), text?(row) }`. The cell shows `text(row)` (default: the exported value) and is a hyperlink to `href(row)`.

- URLs go through the link policy: only `http:`, `https:`, `mailto:` and `tel:` are kept; credentials in the URL, control characters and URLs over 2,083 characters (Excel's limit) are dropped, the cell keeps its plain value and warning `link-blocked` is emitted.
- Relative URLs are skipped unless `xlsx.linkBase` is set; they are then resolved against it and must stay on the same origin.
- PDF link areas are not part of this release.
