---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` descriptors: a list form with `key`, `selectedObject`, named editors (`slider`, `combo`, `registerEditor`), category options and methods, `categoryOrder` and `sortMode`, `visible` with `showHiddenProperties`, `readOnlyWhen` with `readOnlyReason`, and `key`, `oldValue` and `newValue` in `war-value-change`.

Behaviour changes: a type without an editor is read-only, read-only editors keep the focus and use `aria-readonly`, and `setValue` and `setProperty` refuse a read-only property.
