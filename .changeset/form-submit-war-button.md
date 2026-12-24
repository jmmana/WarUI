---
'@warlockcode/warui': minor
---

`war-button` and `war-icon-button` tell the form they submit who they are, so a submit that war-form raises again (after async checks, `onBeforeSubmit`, `submit(intent)`) keeps their `name`/`value`, `formaction`, `formmethod` and `formnovalidate`; `submit(intent)` also finds a war button linked by its `form` attribute.
