# war-signature-pad

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `isEmpty` (signature-pad-base-strokes.ts): runs on every default mount (proved by core-honest).
- `expired` (signature-pad-base-validation.ts): runs on every default mount (proved by core-honest).
- `locked` (signature-pad-base-drawing.ts): runs on every default mount (proved by core-honest).
- `down` (signature-pad-base-handlers.ts): runs on every default mount (proved by core-honest).
- `effectivelyDisabled` (signature-pad-base-form.ts): runs on every default mount (proved by core-honest).
- `ruled` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `visibleStrokes` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `toolButton` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderStylusHint` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderAssisted` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderDiagnostics` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderHint` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderConsent` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderReview` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderSigned` (signature-pad-base-parts.ts): runs on every default mount (proved by core-honest).
- `renderToolbar` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderPenColors` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderPenWidths` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderExpandButton` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderSurface` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderDrawSurface` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderBackdrop` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderGuides` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `renderPlaceholder` (signature-pad-base-surface.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (war-signature-pad.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (war-signature-pad.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-signature-pad.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-signature-pad.ts): runs on every default mount (proved by core-honest).
- `render` (war-signature-pad.ts): runs on every default mount (proved by core-honest).
