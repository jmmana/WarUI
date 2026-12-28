---
'@warlockcode/warui': minor
---

`war-date-time-picker`: the text field that opens a popup is now announced as a combobox in every mode, as in time mode before. Code or tests that find it with `getByRole('textbox')`, as in 2.0.0, must use `getByRole('combobox')`.

New opt-ins, with no change to any default: `portalTarget="inline"` keeps the popup out of the top layer, `showTabValues` writes the picked date and time in the tabs (new `tab-value` part), and `formatFallback="default"` shows the default format of the mode when `format` does not fit it.
