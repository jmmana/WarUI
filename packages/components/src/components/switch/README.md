# war-switch

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `serializeValue` (switch-state.ts): runs on every default mount (proved by core-honest).
- `computeDescribedBy` (switch-render.ts): runs on every default mount (proved by core-honest).
- `render` (switch-render.ts): runs on every default mount (proved by core-honest).
- `renderTrack` (switch-render.ts): runs on every default mount (proved by core-honest).
- `renderStatusSpans` (switch-render.ts): runs on every default mount (proved by core-honest).
- `referencedText` (switch-accessibility.ts): runs on every default mount (proved by core-honest).
- `accessibleName` (switch-accessibility.ts): runs on every default mount (proved by core-honest).
- `watchWidth` (switch-theme.ts): runs on every default mount (proved by core-honest).
- `adoptFallback` (switch-theme.ts): runs on every default mount (proved by core-honest).
- `dirty` (switch-form.ts): runs on every default mount (proved by core-honest).
- `missing` (switch-form.ts): runs on every default mount (proved by core-honest).
- `message` (switch-form.ts): runs on every default mount (proved by core-honest).
- `showInvalid` (switch-form.ts): runs on every default mount (proved by core-honest).
- `syncForm` (switch-form.ts): runs on every default mount (proved by core-honest).
- `activeLocale` (switch-locale.ts): runs on every default mount (proved by core-honest).
- `msg` (switch-locale.ts): runs on every default mount (proved by core-honest).
- `formattedValues` (switch-locale.ts): runs on every default mount (proved by core-honest).
- `shouldUpdate` (switch-diagnostics.ts): runs on every default mount (proved by core-honest).
- `state` (switch-value.ts): runs on every default mount (proved by core-honest).
- `effectivelyDisabled` (switch-value.ts): runs on every default mount (proved by core-honest).
- `model` (switch-value.ts): runs on every default mount (proved by core-honest).
- `button` (switch-value.ts): runs on every default mount (proved by core-honest).
- `mapped` (switch-value.ts): runs on every default mount (proved by core-honest).
- `applyPattern` (switch-value.ts): runs on every default mount (proved by core-honest).
- `lazyHidden` (switch-value.ts): runs on every default mount (proved by core-honest).
- `printText` (switch-value.ts): runs on every default mount (proved by core-honest).
- `state` (switch-base-behavior-1.ts): runs on every default mount (proved by core-honest).
- `dirty` (switch-base-behavior-1.ts): runs on every default mount (proved by core-honest).
- `formattedValues` (switch-base-behavior-2.ts): runs on every default mount (proved by core-honest).
- `accessibleName` (switch-base-behavior-2.ts): runs on every default mount (proved by core-honest).
- `adoptFallback` (switch-base-behavior-3.ts): runs on every default mount (proved by core-honest).
- `syncRenderState` (switch-base-behavior-3.ts): runs on every default mount (proved by core-honest).
- `syncChangedProperties` (switch-base-behavior-3.ts): runs on every default mount (proved by core-honest).
- `syncCustomStates` (switch-base-behavior-3.ts): runs on every default mount (proved by core-honest).
- `getSwitchInternals` (switch-internals.ts): runs on every default mount (proved by core-honest).
- `createSwitchInteractionState` (switch-internals.ts): runs on every default mount (proved by core-honest).
- `createSwitchInternals` (switch-internals.ts): runs on every default mount (proved by core-honest).
