---
'@warlockcode/warui': patch
---

DataView themes, density, locale, direction and formatted columns work with only the component entry imported and in bundled apps: their code is now a lazy part that the matching properties and methods load. Changing `locale` or `formatting` redraws the formatted cells.
