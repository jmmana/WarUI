# war-button

## Core exceptions

The core is an empty shell: every function loads on demand from `features/` or `functions/`. Three functions in `war-button.ts` cannot, and stay as documented exceptions (each has an `@exception` JSDoc tag):

- `static registerIntent(name, color)`: public static API that must exist on the class from the first load. It is a one-line stub: it imports `functions/theme/set-registered-intent` on first call and returns a `Promise<boolean>`.
- `static isHapticSupported()`: public synchronous API. A lazy module could only answer asynchronously, which would change its contract.
- `formDisabledCallback(disabled)`: a form-associated callback. The browser reads it from the prototype when the element is defined and calls it synchronously, so a lazy module cannot add it.
