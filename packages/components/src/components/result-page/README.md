# war-result-page

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `text` (result-page-format.ts): runs on every default mount (proved by core-honest).
- `formatDetails` (result-page-format.ts): runs on every default mount (proved by core-honest).
- `resolveResultPageView` (result-page-template.ts): runs on every default mount (proved by core-honest).
- `renderCodeRow` (result-page-template.ts): runs on every default mount (proved by core-honest).
- `renderMessage` (result-page-template.ts): runs on every default mount (proved by core-honest).
- `renderMetaList` (result-page-template.ts): runs on every default mount (proved by core-honest).
- `renderResultPage` (result-page-template.ts): runs on every default mount (proved by core-honest).
- `builtIn` (result-page-messages.ts): runs on every default mount (proved by core-honest).
- `resultPageMessages` (result-page-messages.ts): runs on every default mount (proved by core-honest).
- `resolvedStatus` (result-page-base-state.ts): runs on every default mount (proved by core-honest).
- `presetConfig` (result-page-base-state.ts): runs on every default mount (proved by core-honest).
- `resolvedLocale` (result-page-base-state.ts): runs on every default mount (proved by core-honest).
- `strings` (result-page-base-state.ts): runs on every default mount (proved by core-honest).
- `actionList` (result-page-base-state.ts): runs on every default mount (proved by core-honest).
- `applyStyles` (result-page-base-styling.ts): runs on every default mount (proved by core-honest).
- `themeStyles` (result-page-base-styling.ts): runs on every default mount (proved by core-honest).
- `renderIcon` (result-page-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (war-result-page.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-result-page.ts): runs on every default mount (proved by core-honest).
- `createRenderRoot` (war-result-page.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-result-page.ts): runs on every default mount (proved by core-honest).
- `updated` (war-result-page.ts): runs on every default mount (proved by core-honest).

These stay for another reason (each has an `@exception` JSDoc tag with its reason):

- `reset` and `toggleDetails` (result-page-base-actions.ts), `focus` (same file): `sync-public-contract`. Callers read the result on the next line, so they cannot wait for a lazy module. Tests read them.
- `registerResultPageLocale` (result-page-messages.ts): `sync-public-contract`. Callers register strings before the page renders.
- `adoptedCallback` (war-result-page.ts, also used by `createRenderRoot`): `define-time`. The browser calls it synchronously when the page moves to another document.
- `convertShowIcon` (result-page-values.ts): `define-time`. The browser reads attributes synchronously when the element upgrades.

Everything else loads on demand: `features/actions.ts` (when `actions` is set, and for `triggerAction()`), `features/meta.ts` (when `meta` is set), `features/copyable-code.ts` (when `copyable-code` is set, and for `copyCode()`), and `features/details.ts` (as before). `result-page/full.js` loads all of them synchronously for server rendering and a first paint with no flash.
