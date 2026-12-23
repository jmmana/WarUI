---
'@warlockcode/warui': patch
---

`war-date-time-picker` in date mode: in the popup, a `modal-popup` wraps Tab at both ends, the calendar grid is a single stop for that wrap, and a popup that is not modal closes (reason `blur`, value unchanged) when Tab moves past its last button.
