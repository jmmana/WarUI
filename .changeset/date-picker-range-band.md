---
'@warlockcode/warui': patch
---

`war-date-time-picker`: a picked range and its preview now show their band from the component entry,
as they already did from the package root and `/full` (the style was not loaded from there). The
preview is a lighter tint than the picked band, a one-day range is round on every side, and there is a
new `war-range-preview` event. Leaving the days or pressing Escape removes the preview, and
`show-keyboard-preview="false"` now also stops the preview on focus.
