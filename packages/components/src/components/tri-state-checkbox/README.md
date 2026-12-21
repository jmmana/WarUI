# war-tri-state-checkbox

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `isState` (tri-state-values.ts): runs on every default mount (proved by core-honest).
- `validatorMessage` (tri-state-base-validity.ts): runs on every default mount (proved by core-honest).
- `formValue` (tri-state-base-validity.ts): runs on every default mount (proved by core-honest).
- `showError` (tri-state-base-validity.ts): runs on every default mount (proved by core-honest).
- `value` (tri-state-base-state-api.ts): runs on every default mount (proved by core-honest).
- `getState` (tri-state-base-state-api.ts): runs on every default mount (proved by core-honest).
- `isIndeterminate` (tri-state-base-state-api.ts): runs on every default mount (proved by core-honest).
- `initialState` (tri-state-base-helpers.ts): runs on every default mount (proved by core-honest).
- `valueFor` (tri-state-base-helpers.ts): runs on every default mount (proved by core-honest).
- `stateText` (tri-state-base-helpers.ts): runs on every default mount (proved by core-honest).
- `render` (tri-state-base-render.ts): runs on every default mount (proved by core-honest).
- `indeterminate` (tri-state-base-state-properties.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-tri-state-checkbox.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (war-tri-state-checkbox.ts): runs on every default mount (proved by core-honest).
- `updated` (war-tri-state-checkbox.ts): runs on every default mount (proved by core-honest).
