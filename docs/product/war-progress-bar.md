# WarProgressBar

Use `<war-progress-bar>` for task progress. Give each bar a short accessible
`label`. The progressbar exposes its real bounds and value when known. It
announces changes of mode, status, and direction, along with programmatic
updates. Rapid forward progress from a data source updates the value without
announcing every change.

## A01 · Value, range and modes ([#2210](https://github.com/jmmana/warui/issues/2210))

| Feature      | API                                                          | Behavior                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PROG-A01-F01 | `value`, `min`, `max`, `currentValue`                        | A numeric value fills its share of the track. The displayed value is clamped. Invalid or out-of-range input emits `war-progress-invalid`.                                                                                 |
| PROG-A01-F02 | `indeterminate`                                              | An absent value or explicit indeterminate mode animates an activity segment and omits the accessible value. A subsequent finite value, including zero, switches to determinate. Reduced motion leaves a static indicator. |
| PROG-A01-F03 | `min`, `max`, `valueFormat`                                  | The range defaults to 0–100. Reversed bounds are ordered and equal bounds are widened to a finite range. Set `valueFormat` to `'value'` or provide `(value, min, max) => string` for actual units.                        |
| PROG-A01-F04 | `percentPrecision`, `roundMode`, `percent`                   | Set 0–6 decimal places and `'nearest'`, `'floor'`, or `'ceil'`. A value strictly between the bounds displays strictly between 0% and 100%.                                                                                |
| PROG-A01-F05 | `steps`, `currentStep`                                       | Use a count or an array of step labels and optional positive weights. Step 0 means no steps completed. Assign any step directly. Up to 100 segments are drawn individually.                                               |
| PROG-A01-F06 | `complete`, `autoReset`, `successMessage`, `showStatusIcon`  | Reaching the maximum switches to success and emits `war-progress-complete` once. Set `autoReset` to reset after the visual transition.                                                                                    |
| PROG-A01-F07 | `status`, `errorMessage`, `retry()`                          | Error keeps the value available and adds an icon, text and a retry button. Listen to the cancelable `war-progress-retry` event to perform a retry.                                                                        |
| PROG-A01-F08 | `status`, `pause()`, `resume()`, `cancel()`, `restart()`     | Paused and cancelled bars preserve progress. Resume and restart return to active progress. Restart raises a cancelable `war-progress-restart` event.                                                                      |
| PROG-A01-F09 | `transition`                                                 | Known and unknown indicators crossfade over 180 ms. Set `transition="false"` to skip the crossfade. Reduced motion skips all movement.                                                                                    |
| PROG-A01-F10 | `smoothing`, `throttle`                                      | Ignore numeric property updates below `smoothing` range units and apply the latest accepted update after the throttle interval in milliseconds. Imperative operations and completion apply immediately.                   |
| PROG-A01-F11 | `monotonic`                                                  | Refuse backward changes and emit `war-progress-invalid` with reason `'backward'`. Development builds also log a warning. With monotonic off, reversing animates and is announced.                                         |
| PROG-A01-F12 | `setValue()`, `increment()`, `finish()`, `fail()`, `reset()` | Methods return a promise that settles after any relevant transition. Calls before mounting and after removal settle immediately. The bubbling `war-progress-change` event reports applied state.                          |

For off-screen or reduced-motion bars the programmatic promise resolves when
the state is rendered. Retry and restart actions resume the display and
preserve the value. The host owns the underlying task.
