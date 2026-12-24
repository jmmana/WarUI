# @warlockcode/warui

Lit web components for WarUI. This scaffold exports the package version.

## WarButton

Import `@warlockcode/warui` to register `<war-button>`. Import the theme
tokens once in the application. The default action is `type="button"`.
Use `type="submit"` or `type="reset"` to act on the associated form and
`form="id"` to associate a form outside the element's ancestors. Set
`WarButton.development = true` to enable development-only label diagnostics.
Listeners can cancel `war-click` before the native action takes place.

## Imports

Import by component path (`@warlockcode/warui/components/button/war-button`) for the smallest download. Import `@warlockcode/warui/all` to register every element.

## Optional features load on demand (2.0)

A component is a small core; its optional features are separate files that the component loads itself the first time you use one (for example, setting `mask` on `war-text-box`). Nothing to import or configure. Import `@warlockcode/warui/components/<component>/full` to load all of a component's features at once, for server rendering, preloading and tests.

Public methods of optional features are async. Await them:

```js
// 1.x
const rsi = chart.getIndicator('rsi');
// 2.0
const rsi = await chart.getIndicator('rsi');
```

The full list of members that changed is in the "Upgrading to 2.0" section of the [root README](../../README.md#upgrading-to-20); the rules for contributors are in [CONTRIBUTING.md](../../CONTRIBUTING.md#component-weight-rules).
