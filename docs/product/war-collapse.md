# WarCollapse

Use `<war-collapse>` for a disclosure with native keyboard and touch support.
The trigger button controls a named region and reports its expanded state.
Closed content is inert. Place controls and text in the default slot and an
optional accessible loading message in the `loading` slot.

## A01 · Open and close mechanics (#2530)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| COLL-A01-F01 | `open`, `toggle()` | Activate the trigger or set expanded state. |
| COLL-A01-F02 | `controlled`, `open`, `defaultOpen` | An uncontrolled panel changes its own state. In controlled mode the host may accept a request by setting `open`. |
| COLL-A01-F03 | `duration`, `easing` | Animate between measured heights, with reduced-motion and interruption handling. |
| COLL-A01-F04 | `animation` | Choose height, fade, slide, scale or none. |
| COLL-A01-F05 | `lazy`, `keepMounted`, `loading` | Compose content when needed. `keep-mounted="false"` removes the slot from the composed tree when closed, leaving caller-owned light DOM intact. |
| COLL-A01-F06 | `defaultOpen`, `reset()` | Use the default until explicitly set and allow resetting. |
| COLL-A01-F07 | `war-before-toggle`, `war-toggle-request`, `war-toggle` | Requests can be canceled before state changes. The final event follows a completed change. |
| COLL-A01-F09 | `trigger="hover"`, `enterDelay`, `leaveDelay` | Enable mouse hover delays while retaining native activation. |
| COLL-A01-F10 | `openOnFocus`, `openOnHash` | Open on focus or a valid hash targeting the disclosure or one of its children. |
| COLL-A01-F11 | `closeOnOutside` | Opt in to closing when a pointer activation starts and finishes outside. |
| COLL-A01-F12 | `autoHeight` | Keep natural content height and resize the animation target while opening. |

COLL-A01-F08 is pending an API decision. The issue requires both the Boolean
property `open` and a method `open()`, which cannot coexist under the same name
in JavaScript. Use `toggle(true)` or `toggle(false)` in the meantime.
