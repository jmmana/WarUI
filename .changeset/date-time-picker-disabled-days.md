---
'@warlockcode/warui': patch
---

Accessibility in `war-date-time-picker`: disabled days are struck through and carry `aria-disabled`; with `disabled-focus-policy="focusable"` days outside `min`/`max` can be reached and give their reason as description (no longer part of the name); opening with no selection on a disabled day rests on the first enabled day of the month.
