---
'@warlockcode/warui': patch
---

Fix: an inline `war-month-year-picker` with `disabled`, or inside a disabled fieldset, still selected periods by pointer and keyboard. It now refuses both and marks its grids with `aria-disabled`. Version 2.0.0 did the same with `disabled`. Methods called from code still work.
