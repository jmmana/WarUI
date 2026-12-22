# war-alert

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `willUpdate` (alert-observers.ts): runs on every default mount (proved by core-honest).
- `applyIconListeners` (alert-icons.ts): runs on every default mount (proved by core-honest).
- `syncIconListeners` (alert-icons.ts): runs on every default mount (proved by core-honest).
- `renderIcon` (alert-icons.ts): runs on every default mount (proved by core-honest).
- `renderBody` (alert-render.ts): runs on every default mount (proved by core-honest).
- `renderMessages` (alert-render.ts): runs on every default mount (proved by core-honest).
- `renderSecondary` (alert-render.ts): runs on every default mount (proved by core-honest).
- `renderTextParts` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `renderMeta` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `renderContent` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `resolveView` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `renderBase` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `render` (alert-render-shell.ts): runs on every default mount (proved by core-honest).
- `effectiveSeverity` (alert-base-queue.ts): runs on every default mount (proved by core-honest).
- `focusOnOpen` (alert-accessibility.ts): runs on every default mount (proved by core-honest).
- `severityTokenPackage` (tokens.ts): runs on every default mount (proved by core-honest).
- `getLocale` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `syncTokens` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `getPartTestId` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `getEffectiveSeverity` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `getRequestedSeverity` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `getSeverityLabel` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `isClamped` (alert-theming.ts): runs on every default mount (proved by core-honest).
- `getAlertInternals` (alert-internals.ts): runs on every default mount (proved by core-honest).
- `createAlertStatePart` (alert-internals.ts): runs on every default mount (proved by core-honest).
- `createAlertInternals` (alert-internals.ts): runs on every default mount (proved by core-honest).
- `stop` (severity-context.ts): runs on every default mount (proved by core-honest).
- `detach` (severity-context.ts): runs on every default mount (proved by core-honest).
- `rules` (alert-base-state.ts): runs on every default mount (proved by core-honest).
- `placer` (alert-base-state.ts): runs on every default mount (proved by core-honest).
- `locale` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `syncTokens` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `partTestId` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `run` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `focusOnOpen` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `releaseResources` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `renderBody` (alert-base-tokens.ts): runs on every default mount (proved by core-honest).
- `requestedSeverity` (alert-base-queue.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (alert-base-queue.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (alert-base-queue.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `updated` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `run` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `clearIconListeners` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `syncIconListeners` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `renderIcon` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `severityLabel` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `clamped` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `renderMessages` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `renderSecondary` (alert-base-render.ts): runs on every default mount (proved by core-honest).
- `run` (severity.ts): runs on every default mount (proved by core-honest).
- `severityFor` (severity.ts): runs on every default mount (proved by core-honest).
- `resolvedName` (severity.ts): runs on every default mount (proved by core-honest).
