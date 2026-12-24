---
'@warlockcode/warui': patch
---

Blazor: `WarTextArea`, `WarCodeEditor` and `WarPinInput` keep what was typed when a render brings back an older `Value` (a slow server or connection). Any other value is written as before.
