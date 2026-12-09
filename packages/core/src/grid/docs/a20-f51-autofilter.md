# GRID-A20-F51 Autofilter in exported Excel sheets

Adds Excel filter buttons on the last header row and can carry grid filters over.

## API

`xlsx.autoFilter: true | { applyGridFilters?, filters? }` puts Excel filter buttons on the last header row, over exactly the header and data range (below any banner rows and above-header group rows). It also writes the hidden `_FilterDatabase` name Excel expects.

- With `applyGridFilters`, `filters` (`{ columnId, equals: [...] }`) become autofilter criteria and rows that do not match are written hidden; criteria Excel cannot express (`kind: 'custom'` or no `equals`) are skipped and each emits `filter-skipped` with its column id.
- With `xlsx.asTable` the table's own filters win and no separate autofilter is written.
- CSV has no filters; the option does not apply there.
