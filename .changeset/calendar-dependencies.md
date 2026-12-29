---
'@warlockcode/warui': minor
---

`WarCalendar` can keep linked events in order and say during a drag where a drop would be refused; without the new options nothing changes.

- `dependencies` (`FS`, `SS`, `FF`, `SF`, with a lag or a lead), `showDependencies` and `dependencyViolation`; circles and links to missing events are reported.
- `dragFeedback.shadeInvalid` and `dragFeedback.cursor`, and the `dragValidity` event, also for keyboard moves.
- A form saved before the rules have arrived is held back instead of accepted.
