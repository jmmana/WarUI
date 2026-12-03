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
## A06 · Design tokens, themes and visual customization (#2535)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| COLL-A06-F01 | `--war-collapse-*` | Set a custom property on a page, a region or one disclosure. The nearest value wins. Omit custom properties to use the defaults below. CSS values follow their property's grammar. |
| COLL-A06-F02 | `theme="light\|dark\|auto"` | Omit `theme` to inherit WarUI tokens from a scoped `data-war-theme` region. Explicit `auto` follows the system through a media query, without a JavaScript theme switch. |
| COLL-A06-F03 | `theme="high-contrast"` | Use the shared enhanced-contrast palette, a 2px border and a 3px keyboard focus outline. The disclosure retains the plus/minus indicator. Forced colors follow the user's system palette. |
| COLL-A06-F04 | `density="compact\|comfortable\|spacious"`, `size="xs\|sm\|md\|lg\|xl"` | Density sets padding. Size sets text size. Omit density to inherit the page's `--war-control-padding-inline`. The trigger keeps a 2.75rem minimum height at every density. |
| COLL-A06-F05 | `::part(header)`, `::part(trigger)`, `::part(icon)`, `::part(panel)`, `::part(content)` | Style the header, native trigger, indicator, controlled region or content wrapper. Groups expose their own parts. Use `--war-collapse-focus-*` to customize the trigger's keyboard outline. |
| COLL-A06-F06 | `data-state` | Space-separated `open` or `closed` plus any of `disabled`, `loading` and `empty`. Use `[data-state~="open"]` for membership. Use `:hover` and `:focus-within` for transient interaction states. The button reflects expanded and disabled semantics and the panel reflects busy state. |
| COLL-A06-F08 | `palette="none\|sequential\|diverging\|categorical\|custom"`, `colorScale` | Optional leading-edge accent. Sequential and categorical palettes use indices 1–3. Diverging distinguishes open and closed. Use `--war-collapse-palette-accent` for custom colors. The arrow or plus/minus and expanded semantics remain independent of color. |
| COLL-A06-F09 | `fontScale`, `--war-collapse-font-*` | Scale the selected font size from 0.75× to 2×. The default 1× scale follows the page's root text size. Tabular numerals are enabled by default when the font supports them. |
| COLL-A06-F10 | `label`, `slot="label"`, `slot="empty"`, `slot="loading"` | Use non-interactive markup for the label. Defaults read “Details”, “No content.” and “Loading…”. Empty state appears when the default slot has no element or non-whitespace text. |

Set `tone` to one of `primary`, `neutral`, `success`, `warning`, `danger`,
or `info`. Set `appearance` to `filled`, `outlined` or `soft`. An appearance
alone uses the primary tone. Omit both for the default surface. `shape`
accepts `rounded`, `square`, `pill` and `circle`. Circle uses full rounding
on the full-width trigger. Unrecognized options fall back to their defaults.

| Token suffix following `--war-collapse-` | Default |
| --- | --- |
| `fill`, `text`, `stroke` | Shared tone tokens or surface, on-surface and border |
| `panel-fill`, `panel-text` | Surface and on-surface |
| `radius`, `border-width` | Shared medium radius and shared 1px width, with 2px in high contrast |
| `padding`, `content-padding` | Density setting, inherited control padding or 0.75rem |
| `gap`, `target-size`, `elevation` | Shared small spacing, 2.75rem and no shadow |
| `font-family`, `font-size`, `font-numeric` | Shared family, shared size with a 1rem fallback and tabular numbers |
| `label-weight`, `line-height` | Shared semibold weight and normal line height |
| `focus-width`, `focus-color`, `focus-offset` | Shared 2px width (3px in high contrast), shared focus color and 2px offset |
| `palette-accent`, `palette-width` | Selected palette accent and 0.25rem |

Custom surface and foreground colors should be checked together for contrast.
The shared theme stylesheet provides the `data-war-theme` and
`data-war-density` context tokens. Explicit component themes and built-in
fallback values also work without that stylesheet.

COLL-A06-F07 awaits a shared brand theme generator and contrast report contract.
F11 awaits a provider and cross-portal inheritance contract. F12 awaits a
shared token export, stylesheet nonce and isolated-context integration contract.
