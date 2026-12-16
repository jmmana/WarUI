# @warlockcode/warui-vue

Vue integration for WarUI. This scaffold exports the package version.

## Optional features load on demand (2.0)

A component is a small core; its optional features are separate files that the component loads itself the first time you use one (for example, setting `mask` on `war-text-box`). Nothing to import or configure. Import `@warlockcode/warui/components/<component>/full` to load all of a component's features at once, for server rendering, preloading and tests.

Public methods of optional features are async. Await them:

```js
// 1.x
const rsi = chart.getIndicator('rsi');
// 2.0
const rsi = await chart.getIndicator('rsi');
```

In a template, call these methods through a template ref and await them. Props and events are unchanged.

The full list of members that changed is in the "Upgrading to 2.0" section of the [root README](../../README.md#upgrading-to-20); the rules for contributors are in [CONTRIBUTING.md](../../CONTRIBUTING.md#component-weight-rules).
