---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

`war-property-grid` shows own keys named `__proto__`, `constructor` or `prototype` as locked rows, which are never written, and the empty key as an editable row labelled `""`.
