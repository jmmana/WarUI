# Theming war-dashboard-layout

## Tokens, themes and parts

Three layers, from the lightest change to the heaviest:

1. **Tokens** (`--war-dash-*`) change one value. They are declared on the element (its `:host`), which is the dashboard's `war-dash` scope; nothing is declared on `:root`.
2. **Themes** (`theme`) choose the colours used where the page defines none. A custom theme is a named set of tokens over a built-in one.
3. **Parts** (`::part(...)`, `partClass`) restyle one element of the chrome when no token covers it.

`el.getTokens()` returns a name to value map of every token, as `getComputedStyle(el)` computes it; call it once the element is connected and rendered. `dashboardTokenReference` (import `components/dashboard-layout/dashboard-token-reference`) lists name, type, default, group and description.

Names follow `--war-dash-<part or concern>-<property>[-<state>]`, in the groups gaps, radii, chrome, handles, placeholders, focus and motion.

## Parts

Every part is a shadow part, carries `data-part` and the class `war-dash__<name>` (the framework wrappers render the same element, so the names are the same there). `partClass` adds yours: a string for every part or one entry per part. `dashboardParts` lists them with their stability: renaming a stable part is a breaking change and needs a major version; experimental ones (`overflow`, `guides`, `hidden-menu`) may change in a minor one.

The panels live in the shadow root. Page CSS reaches them only through parts and tokens; inherited properties such as `font` and `color` come through from the host. Content you slot in keeps the styles of the page. Each panel is labelled by an element of its own shadow root, or by the text of `data-title` in a custom header, so no label has to cross roots.

## Focus

The ring is an outline, so it survives forced colours, and the focused panel is drawn above its neighbours, so touching panels do not cut it. Tune it with the `focus` tokens; `radius-focus` changes the corners while focused, and the ring adds its offset to them. `getContrastFailures(name)` compares title and text (4.5, or 7 in high contrast) and the focus colour (3) with the panel background.

## Spacing and density

`gap` and `padding` win over their tokens. A negative padding token counts as 0, and a negative gap token is not valid CSS, so the default applies.

`density` (or `data-war-density`) sets `--war-dash-density-scale`: 0.75 compact, 1 normal, 1.25 spacious. Panel padding and header height follow the scale; gaps do not. Grip and handle keep a 24px target at every density, 44px on touch screens. Density combines with any theme.

## Custom headers

Content in `slot="header-<id>"` replaces a panel title. Mark its title with `data-title` (it names the panel) and what drags it with `data-drag-handle`: a press drags, and Space or Enter on it picks the panel up. Buttons and inputs inside a header do not drag.

## Resize handles

`resizeHandles` takes `'se'` (the default), the edges `'n'`, `'e'`, `'s'`, `'w'` and the corners `'ne'`, `'nw'`, `'sw'`; a panel's own `resizeHandles` replaces the element's. A handle moves the sides it names and leaves the others where they are; `e` and `w` follow the reading direction. With vertical compaction, a panel made shorter from the top floats up as usual. An empty list reads as `resizable: false`, for the keyboard too. The handles are `aria-hidden` and not tab stops: Shift and the arrows resize from the keyboard. Each has a hit area of at least 24 by 24 CSS pixels (44 on touch screens); `--war-dash-handle-size` sets the drawn mark. A handle on the top edge lies over the header.

## Screen reader messages

A polite live region announces each step. The texts are translated with the component locale.

| When | Message |
| --- | --- |
| Picked up | "{title} picked up at column {x}, row {y}..." with the keys |
| Moved, resized | "{title} moved to column {x}, row {y}", "{title} resized to {w} by {h}" |
| Refused place | "{title} cannot move there, the space is taken" |
| Dropped, cancelled | "{title} dropped at ...", "Move cancelled, {title} returned to ..." |
| Locked | "{title} is locked" |

## Overriding with utility CSS

With `cssLayer` the built-in rules live in the layers `war.reset`, `war.base`, `war.theme` and `war.state` (another prefix if `cssLayer` is a string). An unlayered rule added to the shadow root wins whatever its specificity; from the page, `::part(...)` rules win as usual. A utility framework that uses layers should declare its order first, for example `@layer war.reset, war.base, war.theme, war.state, utilities;`. A browser without `@layer` gets the same rules unlayered. `cssLayer` is off by default.

## Unstyled mode

`unstyled` overrides every colour, shadow, radius and font of the component and keeps places, drag, resize and the browser focus ring. The page then owns: visible focus and contrast, a visible drop preview, targets of at least 24px, and states that are not shown by colour alone.

## High contrast and forced colours

`theme="high-contrast"` thickens borders and draws focus double. `theme="auto"` with `highContrastAuto` picks it under `prefers-contrast: more`. Under forced colours the system colours apply, borders and focus stay outlines.

Manual test on Windows, with a contrast theme on (Settings, Accessibility, Contrast themes):

1. Every panel has a visible border; the header line shows.
2. Tab to a panel: the focus outline is visible and not cut by its neighbour.
3. Press Space: the grip shows an outline, the drop preview is outlined.
4. Move onto a locked panel: the refused preview is dotted.
5. Repeat in a dark and a light contrast theme.

Limits: the automated checks emulate forced colours in Chromium and Firefox only; panel content the page slots in is the page's to check.

## Rendering on a server

Import `@warlockcode/warui/ssr` before rendering with `@lit-labs/ssr`. The server output carries the static states: `data-locked` and `aria-disabled` on locked and static panels, and with `editable`, `data-edit-mode` on the grid and `data-editing` on the panels that can be edited. `data-selected`, `data-dragging`, `data-resizing` and `data-focus-visible` only come from interaction, so they are never in it.

## Differences from the specification

| Specification | Here |
| --- | --- |
| `defineTheme`, `registerTheme`, `exportTheme` | `createDashboardTheme`, `setDashboardTheme`, `formatDashboardTheme` |
| `dragHandleProps`, `titleId` slot props | `data-drag-handle` and `data-title` in the native slot |
| Tokens on `.war-dash` | tokens on the element (`:host`) |
| `styleIsolation: 'none'` | not offered: styles stay in the shadow root |
