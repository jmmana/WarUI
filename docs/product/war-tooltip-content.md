# WarTooltip content and rich tips

WarTooltip content remains plain text by default. Set `content` for a text value, `title` for an optional heading, or assign rich content to the `content` slot. Slotted markup is authored by the host and is never parsed from the `content` string.

## Content, status, and shortcuts

- `title` displays an optional heading.
- `type` accepts `default`, `info`, `success`, `warning`, and `error`. The status is named in text and paired with a symbol; colour is an additional cue.
- `icon` overrides the text symbol for a status.
- `shortcut` accepts plus-separated keys. `mod` adapts to Command on Apple platforms and Ctrl elsewhere. The hint is included in the accessible description.

## Rich and interactive content

Use `<span slot="content">…</span>` for a host-authored template. Keep a normal tooltip non-interactive. When the content contains links or actions, set `interactive`; the panel changes to a nonmodal dialog and moves focus to the first focusable slotted item when opened through a deliberate interaction. Escape closes it and returns focus to its trigger. The component does not trap focus.

The `actions` slot accepts labelled buttons or links. `war-action` bubbles with the action label and target when an action is activated; a polite status message confirms activation.

## Media, loading, and errors

`image` accepts HTTP(S), blob, or image data URLs and loads lazily. Supply `image-alt` with a meaningful alternative. `loadContent(loader)` accepts an async function that receives an `AbortSignal`; the component exposes a polite loading status, caches the last successful value per instance when `cache` is enabled, and announces loader errors. `retry()` calls the last loader again after failure. Removing the element aborts an in-flight load.

## Long text and values

`max-lines` clamps long content, while `show-more` adds a keyboard-operable expand/collapse control. `max-height` adds a scrollable height limit. The full content stays in the document. `value` with `format="number|currency|percent|date"` uses `Intl` and `locale`; `currency` selects the ISO currency code and `unit` appends readable unit text.

## Contextual rules

`rules` is a JSON array of `{ "key", "value", "content" }` entries. `context` is a property containing the current data record. The first exact match replaces the base `content`; malformed rules and missing matches safely fall back to `content`. Rules are data only and are never evaluated as code.

```ts
tooltip.rules = JSON.stringify([
  { key: 'role', value: 'admin', content: 'Manage workspace members.' },
]);
tooltip.context = { role: 'admin' };
```

Every A03 feature has an interactive example under `apps/docs/src/examples/tooltip/TOOL-A03-F01.ts` through `TOOL-A03-F12.ts`.
