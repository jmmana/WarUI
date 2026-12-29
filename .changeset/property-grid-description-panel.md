---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` description panel: `descriptionPanel` (visibility, heading
level, placeholder and empty texts), `getFocusedProperty()`, `clearFocus()` and
`a11y` (describe editors, announce descriptions). The panel is now a named
region with a heading, and it is no longer an `aria-live` region: to have
descriptions announced, set `a11y.announceDescriptions`.
