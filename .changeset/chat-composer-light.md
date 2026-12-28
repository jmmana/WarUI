---
'@warlockcode/warui': patch
---

`war-chat-composer` no longer brings `war-text-area` into the bundle: its input is a native textarea that still grows from `min-rows` to `max-rows`, with the same properties, methods, events, parts and slots, the same look and theme variables, and `war-change`, `war-text-area-input`, `war-text-area-focus` and `war-text-area-blur` as before. Its resize handle is now named in Spanish (string `composerResize`).

Changed since 2.0.0: importing the composer no longer registers `war-text-area`; import `@warlockcode/warui/components/text-area/war-text-area.js` if a page relied on that. The composer no longer lets out the other `war-text-area-*` events it never declared (`keydown`, `select`, `validate`, `mentions-change`, `announce`, `container-resize`, `perf`).
