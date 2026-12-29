---
'@warlockcode/warui': patch
---

`war-date-time-picker`, right-to-left layout: `icons` takes `previous` and `next` (a replacement arrow
turns in right-to-left, and `iconMirror` now works from the component entry); `first-day-of-week="locale"`
and `numbering-system="locale"` follow the locale; `left` and `right` placements are refused; new
`trigger-position="start"`, `start-adornment` and `end-adornment` slots, and `--war-dp-cell-padding-inline-start`
and `--war-dp-header-gap` tokens. A picker that sets none of these is unchanged.
