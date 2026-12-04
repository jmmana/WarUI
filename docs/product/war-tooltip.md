# WarTooltip triggers and visibility

[TOOLTIP-A01 (#2428)](https://github.com/jmmana/warui/issues/2428) defines how tooltips open and dismiss. The [12 live examples](https://ui.warlockcode.com/components/tooltip/) include source and API references.

```html
<war-tooltip content="Save the current plan" trigger="hover focus">
  <button type="button">Save</button>
</war-tooltip>
```

## Controls

| Feature      | API and behavior                                                                                                                                                                                                                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TOOL-A01-F01 | The default `trigger="hover focus"` opens after `open-delay` (400 ms) when hovered. Moving onto the popup keeps it visible. Leaving the trigger and popup starts `close-delay` (120 ms).                                                                                                                                      |
| TOOL-A01-F02 | `trigger="focus"` opens on focus and closes on blur. `focus-visible-only` uses the browser's keyboard focus heuristic.                                                                                                                                                                                                        |
| TOOL-A01-F03 | `trigger="click"` toggles the tooltip and exposes expanded state. Combine it with `hover` to preview on hover and pin on click.                                                                                                                                                                                               |
| TOOL-A01-F04 | `trigger="longpress"` opens after a stationary touch hold. `long-press-delay` defaults to 500 ms. The tooltip closes on release, and the following touch click is suppressed. The browser may give a short haptic cue. Keyboard focus provides an alternative.                                                                |
| TOOL-A01-F05 | Set `open`, call `show()` or `hide()`, or assign the property before mounting. `trigger="manual"` disables automatic opening. In `controlled` mode user actions and methods emit `war-open-request`; commit accepted requests by writing `open`.                                                                              |
| TOOL-A01-F06 | `dismiss-on="escape outside"` is the default. Add `scroll` for ancestor scrolling and `activation` for trigger activation. Use a space- or comma-separated list. Escape leaves focus where it is.                                                                                                                             |
| TOOL-A01-F07 | `wrap-disabled` makes the wrapper around a disabled slotted control available to pointer and keyboard input. Use the tooltip text to give the reason. The control retains its disabled behavior.                                                                                                                              |
| TOOL-A01-F08 | `only-when-truncated` checks horizontal and vertical overflow and responds to resize and text changes. If no explicit content is supplied, it uses the full trigger text.                                                                                                                                                     |
| TOOL-A01-F09 | Give related tooltips the same `group`. Hovering a tooltip in a warm group opens immediately while a group member is visible or during `warmup` (700 ms by default) after the group closes.                                                                                                                                   |
| TOOL-A01-F10 | `target` accepts a selector or element reference for an external trigger. `anchor` can override positioning with an element or viewport coordinates `{ x, y }`. The tooltip follows moving elements. Missing or removed references leave it hidden.                                                                           |
| TOOL-A01-F11 | The cancelable `war-before-show` or `war-before-hide` runs before the committed change. `war-show` or `war-hide` follows that change. Events bubble and cross the shadow boundary with `{ open, cause, target }`. A guard can call `preventDefault()` synchronously and request a new change when asynchronous checks finish. |
| TOOL-A01-F12 | `touch="tap"` makes a normal first tap reveal the tooltip while still running the native action. Tapping away dismisses it. `touch="none"` disables this implicit touch trigger. Explicit `click` and `longpress` modes still work.                                                                                           |

Supply plain text through `content` or formatted text through `slot="content"`. Tooltips describe an already named trigger and support readable text or formatting. Keep actions in the trigger or use a separate popover for interactive popup content. The trigger carries a same-root `aria-describedby` reference, including when the floating tooltip is closed.

The `placement` property defaults to `top` and can use any standard Floating UI side and alignment. The surface can flip or shift at viewport edges. Browsers with Popover API support display the tooltip in the top layer to escape ancestor overflow and transforms.
