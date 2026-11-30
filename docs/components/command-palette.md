# WarCommandPalette: invocation and lifecycle

Issue #252 (epic #251). Covers COMM-A01-F01, F02 and F03. Live examples are in `docs/examples/command-palette/`.

## Properties

| Property | Attribute | Default | Description |
| --- | --- | --- | --- |
| `hotkeys` | none | `['Mod+K']` | Global hotkeys, listened for on `window` in the capture phase. `Mod` is Meta on Apple platforms and Control elsewhere. An empty array disables all global hotkeys and leaves browser defaults untouched. `preventDefault` is called only for a matched hotkey. Key auto-repeat is swallowed and never toggles. Letter hotkeys fall back to the physical key (`event.code`) on non-Latin layouts. |
| `platform` | `platform` | `''` | Platform override (`mac`, `windows`, `linux`). Empty detects from `navigator.platform`. |
| `open` | `open` | `undefined` | Controlled visibility. When set, visibility always follows this value. |
| `defaultOpen` | `default-open` | `false` | Initial visibility when uncontrolled. Ignored when `open` is provided. |
| `animationDuration` | `animation-duration` | `150` | Open and close transition in ms. `prefers-reduced-motion` forces 0. |
| `label` | `label` | `Command palette` | Accessible name of the dialog. |
| `searchLabel` | `search-label` | `Search commands` | Accessible name of the search input. |

## Methods

- `show(): Promise<void>` is the spec's `open()`. It is named `show` because `open` is the controlled property. It resolves after the open transition.
- `close(): Promise<void>` resolves after the close transition.
- `toggle(): Promise<void>` opens a closed palette and closes an open one.
- `isOpen(): boolean` returns the effective open state.

Calls that do not change state are no-ops: no event is fired and the promise resolves once any running transition ends. Calling the opposite method during a transition reverses it, and the interrupted call's promise resolves at the moment of reversal. Calling a method on a removed element rejects with an `Error`. Calling before the element is connected queues the change until it mounts.

## Events

`war-open-change` (cancelable, bubbles, composed). `detail` is `{ open: boolean, reason: 'hotkey' | 'escape' | 'api' }` and `open` is the requested value.

- Uncontrolled: the change is applied unless a listener calls `preventDefault()`.
- Controlled: the palette never changes itself; the parent applies the value by updating `open`.

Switching between controlled and uncontrolled at runtime logs a `console.warn`.

## Accessibility

The palette renders a native `<dialog>` opened with `showModal()` (focus trap, inert page), with `role="dialog"`, `aria-modal="true"` and an accessible name. Focus moves to the search input on open and returns to the previously focused element on close, regardless of whether the change came from a hotkey, a method call or the `open` property. Page scroll is locked while open. Escape closes the palette. Always provide a visible trigger as well; the hotkey is optional.