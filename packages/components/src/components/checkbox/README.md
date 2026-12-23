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
- `getEffectiveDirection` (checkbox-base-interaction.ts): runs on every default mount (proved by core-honest).
- `render` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderControl` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderIndicator` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `renderContent` (checkbox-base-render.ts): runs on every default mount (proved by core-honest).
- `checked` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `indeterminate` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-checkbox.ts): runs on every default mount (proved by core-honest).
- `updated` (war-checkbox.ts): runs on every default mount (proved by core-honest).

Tagged `@exception sync-public-contract` (the reason and the callers are in each JSDoc): `formDisabledCallback` (checkbox-base-validation.ts), `formResetCallback` (checkbox-base-validation.ts), `check` (checkbox-base-validation.ts), `uncheck` (checkbox-base-validation.ts), `toggle` (checkbox-base-validation.ts), `setIndeterminate` (checkbox-base-validation.ts), `reset` (checkbox-base-validation.ts), `validity` (checkbox-base-validation.ts), `validationMessage` (checkbox-base-validation.ts), `checkValidity` (checkbox-base-validation.ts), `reportValidity` (checkbox-base-validation.ts), `setCustomValidity` (checkbox-base-validation.ts), `setFormFieldState` (checkbox-base-validation.ts), `runValidation` (checkbox-base-validation.ts), `selectedCount` (checkbox-base-group.ts), `getFormattedSelectionCount` (checkbox-base-group.ts), `getDesignTokens` (checkbox-base-group.ts), `selectionSummary` (checkbox-base-group.ts), `getGroupCount` (checkbox-base-group.ts), `getGroupSelectedValues` (checkbox-base-group.ts), `selectGroup` (checkbox-base-group.ts), `clearGroup` (checkbox-base-group.ts), `resetGroup` (checkbox-base-group.ts), `confirmSelection` (checkbox-base-group.ts), `emitGroupChange` (checkbox-base-group.ts), `detail` (checkbox-base-group.ts), `focus` (checkbox-base-interaction.ts), `activate` (checkbox-base-interaction.ts), `setState` (checkbox-base-interaction.ts), `activateWithCause` (checkbox-base-interaction.ts), `checked` (war-checkbox.ts), `indeterminate` (war-checkbox.ts), `disconnectedCallback` (war-checkbox.ts), `onFormRe` (checkbox-base-state.ts), `booleanValue` (checkbox-boolean-value.ts).

Tagged `@exception sync-preventDefault` (the event must be cancelled while it is dispatched): `handleControlKeyDown` (checkbox-base-interaction.ts), `onContextMenu` (checkbox-base-interaction.ts), `onFormSubmit` (checkbox-base-state.ts).
