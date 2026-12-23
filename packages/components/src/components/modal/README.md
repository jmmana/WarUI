# war-modal

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `passive` (modal-dialog.ts): runs on every default mount (proved by core-honest).
- `hideDialog` (modal-dialog.ts): runs on every default mount (proved by core-honest).
- `applySurfaceStyle` (modal-media.ts): runs on every default mount (proved by core-honest).
- `text` (modal-media.ts): runs on every default mount (proved by core-honest).
- `surfaceStyle` (modal-media.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (modal-lifecycle.ts): runs on every default mount (proved by core-honest).
- `updated` (modal-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderHeader` (modal-render.ts): runs on every default mount (proved by core-honest).
- `renderBodyErrors` (modal-render.ts): runs on every default mount (proved by core-honest).
- `renderBodyFailure` (modal-render.ts): runs on every default mount (proved by core-honest).
- `renderFooter` (modal-render.ts): runs on every default mount (proved by core-honest).
- `resolveDialogAttributes` (modal-render-shell.ts): runs on every default mount (proved by core-honest).
- `render` (modal-render-shell.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `updated` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `hideDialog` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `applySurfaceStyle` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderHeader` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderBody` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderFooter` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderPanel` (modal-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `passive` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `onHistory` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `onViewport` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `text` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `surfaceStyle` (modal-base-behavior.ts): runs on every default mount (proved by core-honest).
- `constructor` (war-modal.ts): runs on every default mount (proved by core-honest).
- `setModalMessages` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `modalLocale` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `pseudo` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `modalText` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `modalFormat` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `modalSort` (modal-i18n.ts): runs on every default mount (proved by core-honest).
- `modalNormalizeDigits` (modal-i18n.ts): runs on every default mount (proved by core-honest).
