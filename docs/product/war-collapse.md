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

## A02 · Header and trigger (#2531)

Set `header` and optional `subtitle` for localized labels. `heading-level`
sets the semantic outline and `label` can override the trigger name.
`icon-position` follows the reading direction. Customize state icons via
`openIcon`, `closeIcon`, `loadingIcon` and their corresponding named slots.
Use `trigger-area="icon"` to restrict pointer activation while keeping the
native trigger keyboard accessible.

The `header` slot accepts supplementary markup and `actions` holds independent
buttons. Open panels stay visible when `disabled`. Set `disabled-reason`,
`status` and `progress` for textual context. Use `sticky-header` and
`sticky-offset` inside a scroller. Enable `header-tooltip` to show truncated
header text or a `hint` on hover and focus, with a configurable `tooltip-delay`.
Set `tooltip` to supply explicit details that appear immediately. Escape
dismisses either tooltip.
## A03 · Groups and accordion behaviour (#2532)

Use `<war-accordion>` with named `war-collapse` children or keyed `items`.
Choose `mode`, `max-open` and `collapsible` to set selection rules. Read
or assign open keys via `value`. `expandAll()` and `collapseAll()` respect
those rules. Groups bind direct children, allowing nested accordions with
independent selection. Arrow keys, Home and End move between panel triggers.

Use `variant` or `ghost` for group appearance. Keyed data rows support
reordering (`reorderable`, `movePanel()`) and removal (`removable`,
`removePanel()`). Reorder buttons offer a keyboard alternative to drag.
Use `searchable`, `search`, and optional `matcher` for filtering, or
`steps`, `next()` and `resetSteps()` for sequential review. Listen for
`war-accordion-change`, `war-accordion-reorder` and `war-accordion-remove`.

## A04 · Content, persistence and integration (#2533)

Place forms, tables, and other native structures in the default slot.
Set `max-height` in pixels for a scrollable panel. Use `persist-key` for
optional local state, or `hash-sync="push|replace"` to link a named panel.
Explicit `open` and controlled state take precedence over stored preferences.

Use `orientation="horizontal"` for a collapsible sidebar and
`collapsed-size` for its handle width. Set `lines` for a preview and
`auto-toggle` to show the trigger only when text is clipped. Use
`print-expand` to reveal closed content in print. The `validation` count
shows errors in the header, and native form validation opens the panel
containing the first invalid control.

After motion completes, the element emits `war-toggle`, followed by
`war-collapse-change` with the panel ID, and `war-collapse-interaction` for explicit
interactions. The library sends no events to a network service.
