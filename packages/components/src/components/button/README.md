# war-button

## Core exceptions

The core is as empty as it can be: features load on demand from `features/` or `functions/`. These members stay in the core on purpose, each with an `@exception` JSDoc tag.

Public and platform contract:

- `static registerIntent(name, color)`: public static API that must exist on the class from the first load. It is a one-line stub: it imports `functions/theme/set-registered-intent` on first call and returns a `Promise<boolean>`.
- `static isHapticSupported()`: public synchronous API. A lazy module could only answer asynchronously, which would change its contract.
- `formDisabledCallback(disabled)`: a form-associated callback. The browser reads it from the prototype when the element is defined and calls it synchronously, so a lazy module cannot add it.
- `static featureIndex = () => import('./feature-index.js')`: a one-line loader the core needs to download the lazy feature index.

First template (`button-render.ts`): `renderPart` and `renderButtonContents` compose the feature parts. Each part is a call into a lazy feature that renders nothing until it loads.

Default path (tagged `@exception default-path`, run on every default mount):

- `render()` and `getButton` (`button-base-api.ts`).
- `renderButtonExtras` and `renderButtonTail` (`button-render.ts`).

Lazy index note: `setFeatureDefaults(this)` must be the last statement of the constructor, or the index would always download.
