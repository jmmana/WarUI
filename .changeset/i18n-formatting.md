---
'@warlockcode/warui-core': minor
'@warlockcode/warui': patch
---

New formatting helpers in `@warlockcode/warui-core` (each also has its own subpath under `i18n/`): `formatList`, `formatUnit`, `compareText`, `formatTimeDistance` (chooses the unit) and `formatCompactNumber` (compact text beside the exact one).

`formatDate` and `formatTime` used to throw a `RangeError` on an invalid date; they now return `""`.
