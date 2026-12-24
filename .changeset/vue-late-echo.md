---
'@warlockcode/warui-vue': patch
---

`v-model` on `WarTextArea`, `WarCodeEditor` and `WarPinInput` keeps what was typed when the app answers after the next keystroke. A value the field did not report (a reset, a formatted text) is applied as before.
