---
'@warlockcode/warui': minor
---

`WarCalendar` can refuse a change and say why; without the new options nothing changes and nothing more is downloaded.

- `resources[].eventOverlap` overrides `eventOverlap` for one resource.
- A move or resize that would pass `resources[].capacity` is refused, naming what is left.
- `rejectionFeedback` shows a toast or a tooltip and announces the message; `messages` and `formatRejection` replace its English text.
- `constraints`, `addConstraint()` and `removeConstraint()` add named rules.
- With any of these, or `revertOnReject`, a refused move, resize, copy or editor save fires `eventchangerejected` with every broken rule, and `beforeeventchange` can refuse a move or resize.

In conflict marks, an all-day event now reads only its own days, times follow `timeZone`, and the tooltip stays inside the calendar.
