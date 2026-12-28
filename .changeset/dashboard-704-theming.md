---
'@warlockcode/warui': minor
---

`war-dashboard-layout` theming:

- State attributes `data-edit-mode`, `data-editing`, `data-focus-visible` and `aria-disabled`; drag and resize states are set before their start events.
- Parts carry `data-part` and `war-dash__<name>` classes; `partClass` adds yours. Slots `header-<id>` (with `data-drag-handle` and `data-title`), `actions-<id>`, `grip-<id>` and `placeholder`.
- Custom themes with `createDashboardTheme`, `setDashboardTheme` and `formatDashboardTheme`; `war-density-change`; `war-theme-change` also on system changes.
- Opt-in: `highContrastAuto`, `cssLayer`, `styleInjection`, `strictTokens`, `cacheTileClass`.
- `updateItem()` and a headless controller.
- Behaviour changes: `war-theme-change` no longer fires when the theme set is the one already in place, and a panel token whose value has `url()` or `expression()` is now ignored.
- Fixed: a keyboard move that passed another panel dropped the focus, so the panel could not be dropped with the keyboard.
