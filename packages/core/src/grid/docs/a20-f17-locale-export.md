# GRID-A20-F17 Locale-aware export formatting

`locale`, `timeZone`, `dateFormat`, `numberFormat` (Intl options) apply to `valueMode: formatted` in text formats. Precedence: export option, grid `locale`, `en-US` (unsupported tags warn). Time zones convert before formatting. Raw CSV ignores the locale (ISO, `.`) unless `csv.decimalSeparator` is set; XLSX keeps raw typed cells. `localeDirection` and `lang` expose RTL and the `lang` value for print and PDF.
