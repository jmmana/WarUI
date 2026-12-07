# GRID-A20-F37 PDF watermarks

Draws a text watermark such as DRAFT across every page of the exported PDF.

## API

A text watermark is drawn on every page using the built-in Helvetica Bold, so only Latin-1 text is supported (other characters become `?`). Options: `text`, `angle` (degrees, default 45), `opacity` (default 0.15), `fontSize` (default 72), `color` (`#rrggbb`), `layer` (`behind` default, or `above`). The watermark is marked as an artifact, so screen readers skip it. Encryption is not part of this release.
