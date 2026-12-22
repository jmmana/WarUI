# war-text-box

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `warn` (text-box-warnings.ts): runs on every default mount (proved by core-honest).
- `alignLabels` (text-box-layout.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `adoptServerText` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `referencedText` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `updated` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `announceLength` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (text-box-lifecycle.ts): runs on every default mount (proved by core-honest).
- `reflectStates` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `applyTheme` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `applyAssist` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `applyPartClasses` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `shownText` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `inputElement` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `inputType` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `showsInvalid` (text-box-appearance.ts): runs on every default mount (proved by core-honest).
- `renderInput` (text-box-render.ts): runs on every default mount (proved by core-honest).
- `renderLabelRow` (text-box-render.ts): runs on every default mount (proved by core-honest).
- `renderErrorBox` (text-box-render.ts): runs on every default mount (proved by core-honest).
- `formatDescribedBy` (text-box-render.ts): runs on every default mount (proved by core-honest).
- `render` (text-box-render.ts): runs on every default mount (proved by core-honest).
- `formValue` (text-box-selection.ts): runs on every default mount (proved by core-honest).
- `validity` (text-box-validity.ts): runs on every default mount (proved by core-honest).
- `errors` (text-box-validity.ts): runs on every default mount (proved by core-honest).
- `validationState` (text-box-validity.ts): runs on every default mount (proved by core-honest).
- `customMessage` (text-box-validity.ts): runs on every default mount (proved by core-honest).
- `blocked` (text-box-validity.ts): runs on every default mount (proved by core-honest).
- `sync` (text-box-editing.ts): runs on every default mount (proved by core-honest).
- `rewrites` (text-box-events.ts): runs on every default mount (proved by core-honest).
- `reflectStates` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `applyAssist` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `value` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `shownText` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `maskHint` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `inputElement` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `messagesBySeverity` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `errors` (text-box-base-value.ts): runs on every default mount (proved by core-honest).
- `length` (text-box-base-api.ts): runs on every default mount (proved by core-honest).
- `rewrites` (text-box-base-api.ts): runs on every default mount (proved by core-honest).
- `adoptServerText` (text-box-base-render.ts): runs on every default mount (proved by core-honest).
- `announceLength` (text-box-base-render.ts): runs on every default mount (proved by core-honest).
