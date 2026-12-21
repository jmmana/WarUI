# war-checkbox

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `nextCheckboxInstanceId` (checkbox-instance-id.ts): runs on every default mount (proved by core-honest).
- `idBase` (checkbox-base-state.ts): runs on every default mount (proved by core-honest).
- `labelId` (checkbox-base-state.ts): runs on every default mount (proved by core-honest).
- `currentErrorMessage` (checkbox-base-validation.ts): runs on every default mount (proved by core-honest).
- `computeValidity` (checkbox-base-validation.ts): runs on every default mount (proved by core-honest).
- `syncValidity` (checkbox-base-validation.ts): runs on every default mount (proved by core-honest).
- `displayedErrorMessage` (checkbox-base-validation.ts): runs on every default mount (proved by core-honest).
- `getGroupMembers` (checkbox-base-group.ts): runs on every default mount (proved by core-honest).
- `isDisabled` (checkbox-base-group.ts): runs on every default mount (proved by core-honest).
- `currentFormValue` (checkbox-base-group.ts): runs on every default mount (proved by core-honest).
- `effectiveDirection` (checkbox-base-interaction.ts): runs on every default mount (proved by core-honest).
- `render` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderControl` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderIndicator` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderContent` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `checked` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `indeterminate` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `updated` (war-checkbox.ts): runs on every default mount (proved by core-honest).
