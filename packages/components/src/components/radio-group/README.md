# war-radio-group

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `effectiveLocale` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `text` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `childOptions` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `items` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `visible` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `isOff` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `selected` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `labelOf` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `dirty` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `touched` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `errors` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `warnings` (radio-group-items.ts): runs on every default mount (proved by core-honest).
- `shouldUpdate` (radio-group-lifecycle.ts): runs on every default mount (proved by core-honest).
- `syncRadioUpdatedObservers` (radio-group-lifecycle.ts): runs on every default mount (proved by core-honest).
- `syncRadioCustomProps` (radio-group-lifecycle.ts): runs on every default mount (proved by core-honest).
- `syncRadioFormState` (radio-group-lifecycle.ts): runs on every default mount (proved by core-honest).
- `syncRadioUpdated` (radio-group-lifecycle.ts): runs on every default mount (proved by core-honest).
- `priceText` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `facts` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `renderOptionVisuals` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `content` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `computeOptionMeta` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `renderRadioInput` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `renderOptionBody` (radio-group-render-options.ts): runs on every default mount (proved by core-honest).
- `renderOptionOverlays` (radio-group-render-list.ts): runs on every default mount (proved by core-honest).
- `renderOption` (radio-group-render-list.ts): runs on every default mount (proved by core-honest).
- `renderList` (radio-group-render-list.ts): runs on every default mount (proved by core-honest).
- `inputs` (radio-group-interaction.ts): runs on every default mount (proved by core-honest).
- `renderPendingConfirm` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `renderRadioLegendAndHint` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `renderRadioControls` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `renderRadioGroupBox` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `renderRadioFeedback` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `render` (radio-group-render.ts): runs on every default mount (proved by core-honest).
- `items` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `visible` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `dirty` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `touched` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `errors` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `warnings` (radio-group-base-api.ts): runs on every default mount (proved by core-honest).
- `formatMessage` (logic.ts): runs on every default mount (proved by core-honest).
- `safeLocale` (logic.ts): runs on every default mount (proved by core-honest).
- `fold` (logic.ts): runs on every default mount (proved by core-honest).
- `normalizeDigits` (logic.ts): runs on every default mount (proved by core-honest).
