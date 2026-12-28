---
'@warlockcode/warui': patch
---

Fix: an inline `war-month-year-picker` with `disabled`, or inside a disabled fieldset, still selected periods by pointer and keyboard. It now refuses pointer, keyboard, wheel and touch, disables its controls and marks its grids with `aria-disabled`. Version 2.0.0 did the same with `disabled`. Values set from code still work.
