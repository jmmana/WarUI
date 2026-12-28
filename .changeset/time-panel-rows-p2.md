---
'@warlockcode/warui': minor
---

Time entry of `war-date-time-picker`:

- New `segmentedInput`, `allowPartial`, `spinAcceleration`, `wrapAround`, `innerRingPosition`, and `timeView="spin"`.
- In typed segments, a second digit that does not fit starts the segment again: `1` then `3` on a 12-hour clock gives 3.
- The stepper fields are spinbuttons: Up, Down, Home and End work, and a step passes over disabled values.
- Disabled time cells carry `aria-disabled`.
- New event `war-validity-change`; `war-clock-view-change` also says `clockView` as `hours`, `minutes` or `seconds`.
- `isTimeDisabled` is asked once per value in a render; when it throws, the error is logged and the time stays enabled.

Changed since 2.0.0: the stepper fields have the role `spinbutton`, not textbox.
