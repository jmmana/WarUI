---
'@warlockcode/warui': minor
---

`war-date-time-picker`, right-to-left: `keyboardMode="logical"`; arrows between segments go to the one drawn
beside; `monthsPerRow`; `showRangePreview`; `bidiIsolation="unicode"`, and copied text carries no direction
marks; `war-placement-change` adds `physical`; with `observeDirection` the field and popup carry `dir` and `lang`;
`columnOrder="locale"` puts the day period where the locale writes it (the default order is unchanged); titles are isolated and carry the `lang` of the dates when
`uiLocale` differs; built-in Arabic, Hebrew, Persian and Urdu labels load when `uiLocale` asks for them.
