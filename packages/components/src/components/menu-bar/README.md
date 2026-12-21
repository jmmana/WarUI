# war-menu-bar

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `resolveMenuBarPalette` (menu-bar-theme.ts): runs on every default mount (proved by core-honest).
- `getMenuBarInternals` (menu-bar-internals.ts): runs on every default mount (proved by core-honest).
- `applyMenuBarTheme` (menu-bar-apply-theme.ts): runs on every default mount (proved by core-honest).
- `permitted` (menu-bar-base-commands.ts): runs on every default mount (proved by core-honest).
