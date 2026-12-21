# war-password-input

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `estimatePassword` (strength.ts): runs on every default mount (proved by core-honest).
- `renderConfirm` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderEstimate` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderLastUsed` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderRemember` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderSignInLinks` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderHelp` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderNotices` (password-input-extras.ts): runs on every default mount (proved by core-honest).
- `renderMask` (password-input-template.ts): runs on every default mount (proved by core-honest).
- `renderField` (password-input-template.ts): runs on every default mount (proved by core-honest).
- `renderRevealButton` (password-input-template.ts): runs on every default mount (proved by core-honest).
- `renderEntryButtons` (password-input-template.ts): runs on every default mount (proved by core-honest).
- `renderMessages` (password-input-template.ts): runs on every default mount (proved by core-honest).
- `locked` (password-input-base-locking.ts): runs on every default mount (proved by core-honest).
- `validationMessage` (password-input-base-form.ts): runs on every default mount (proved by core-honest).
