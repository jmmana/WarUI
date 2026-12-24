---
'@warlockcode/warui': minor
---

war-date-time-picker: `minRangeDays`, `maxRangeDays`, `rangeInclusive`, `rangeDisabledPolicy`, `periodMultiple`, `segmentOverflow`, `segmentLargeStep`, `onKeyCommand`, `validateKeyBindings()`, `onKeyBindingWarning` and `platform`; `Mod` in key bindings, `null` removes a command, and AltGr and input-method keys are no commands.

`war-keyboard-command` (and `onKeyCommand`) now also fires, and can be cancelled, for the period arrows, `skipDisabledOnArrow`, Shift extension of a range and the `modifierSelection` keys of several dates, where 2.0.0 did not fire it.
