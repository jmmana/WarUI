# GRID-A20-F32 Images in exported cells

Embeds pictures in Excel cells instead of exporting URLs, with size, fit and placeholders for failed images.

## API

`columns[].exportImage: { src(row), width, height, fit, alt }`. `src` returns bytes (`{ data: Uint8Array }`) or a base64 data URL of a PNG, JPEG or GIF; the type is detected from the file header and a mismatch or unknown format counts as failed. Images are embedded as pictures (a drawing with one anchor per cell), identical images share one media file, `fit: 'contain'` (default) keeps the aspect ratio inside the box (default 64 x 64 px), `fill` stretches. Rows are made tall enough for their picture and the column wide enough; `alt` becomes the picture's alternative text (default: the column header).

A missing or invalid image leaves the text `[image]` in the cell and emits warning `image-failed` with the column id. The export is synchronous, so load remote images first (fetch the bytes yourself) and return them from `src`; an async `exportImageLoader` and images in PDF cells and headers are not part of this release.
