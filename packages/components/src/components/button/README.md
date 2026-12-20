# war-button

## Core exceptions

The core is an empty shell: every function loads on demand from `features/` or `functions/`. Five members cannot, and stay as documented exceptions (each has an `@exception` JSDoc tag):

- `static registerIntent(name, color)`: public static API that must exist on the class from the first load. It is a one-line stub: it imports `functions/theme/set-registered-intent` on first call and returns a `Promise<boolean>`.
- `static isHapticSupported()`: public synchronous API. A lazy module could only answer asynchronously, which would change its contract.
- `formDisabledCallback(disabled)`: a form-associated callback. The browser reads it from the prototype when the element is defined and calls it synchronously, so a lazy module cannot add it.
- `static featureIndex = () => import('./feature-index.js')`: a one-line loader the core needs to download the lazy feature index.
- `button-render.ts` (`renderPart`, `renderButtonContents`, button/tail renders): the render that composes the feature parts into the first template. Each part is a call into a lazy feature that renders nothing until it loads (`@exception` in code).

Lazy index note: `setFeatureDefaults(this)` must be the last statement of the constructor, or the index would always download.
