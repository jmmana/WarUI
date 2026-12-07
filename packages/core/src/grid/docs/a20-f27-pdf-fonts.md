# GRID-A20-F27 Custom and non-Latin fonts in PDF export

Registered TrueType fonts are embedded (always subset to the glyphs used) and tried per character.

## API

- `pdf.fonts: [{ family, src, style?, weight? }]` registers faces; `pdf.fontFallbacks: ['Noto Sans', 'Noto Sans Arabic']` orders the families tried per character (unlisted families follow in registration order). The older `pdf.font` list is still accepted and tried after them; the built-in Helvetica is the last resort.
- A character no registered font has is drawn with the next font that has it; characters nobody has are reported (`pdf-missing-glyphs`).
- RTL text is shaped (Arabic joining) and reordered by the existing bidi layout.
- `pdf.subsetFonts` is accepted only as `true`: a full font is never embedded, `false` throws.
- `style` and `weight` are recorded for your own bookkeeping; face selection is per character, not per bold/italic run, in this release.

No live example ships with this feature because it needs a font file supplied by the app.
