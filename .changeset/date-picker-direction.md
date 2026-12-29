---
'@warlockcode/warui': patch
---

`war-date-time-picker`, right to left: `direction-source="locale"` now lays the picker out as it
reports it (by the script of the locale; an explicit `dir` wins), `dir="auto"` follows the nearest
ancestor, `observe-direction` also reports changes of any ancestor and of its own `dir` (with
`previous` in the event), and `bidi-isolation` works without extra imports and takes `auto`, `on`
and `off`.
