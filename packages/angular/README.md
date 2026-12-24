# @warlockcode/warui-angular

Angular integration for WarUI. This scaffold exports the package version.

The Angular adapter builds as an Angular Package Format library with
partial Ivy compilation. Use the built `dist/` directory for package
inspection. The generated test fixture is compiled separately for tests
and is outside the public entry point.

## Optional features load on demand (2.0)

A component is a small core; its optional features are separate files that the component loads itself the first time you use one (for example, setting `mask` on `war-text-box`). Nothing to import or configure. Import `@warlockcode/warui/components/<component>/full` to load all of a component's features at once, for server rendering, preloading and tests.

Public methods of optional features are async. Await them:

```js
// 1.x
const rsi = chart.getIndicator('rsi');
// 2.0
const rsi = await chart.getIndicator('rsi');
```

In Angular, call these methods on the element reference and await them. Inputs and outputs are unchanged.

The full list of members that changed is in the "Upgrading to 2.0" section of the [root README](../../README.md#upgrading-to-20); the rules for contributors are in [CONTRIBUTING.md](../../CONTRIBUTING.md#component-weight-rules).

## Element validity in forms (opt-in)

The wrappers bind values to `formControl` and `ngModel`. By default they add no validator, so a form stays valid exactly as before. To have each WarUI field report its own validity (`required`, limits, async checks) add one provider, for the app or for one component:

```ts
import { provideWarFormValidators } from '@warlockcode/warui-angular';

bootstrapApplication(App, { providers: [provideWarFormValidators()] });
```

An invalid field then gives the control the error `{ war: message }`. While a field is still checking, the control is `PENDING`. This may become the default in the next major version.

## Angular signals integration (GRID-A02-F10)

`WarGridState` turns the headless grid state into read-only Angular signals.
Create it from a grid API inside a component or service and derive UI with
`computed()`:

```ts
import { computed } from '@angular/core';
import { createWarGridState, WarGridComponent } from '@warlockcode/warui-angular';

export class Page {
  readonly grid = viewChild(WarGridComponent);
  readonly state = createWarGridState(this.grid().gridApi!);
  readonly selectionCount = computed(() => this.state.selectedRows().length);
}
```

- `selectedRows` — full row objects for the current selection, in grid row order.
- `sortModel` — active sort descriptors (`[]` when unsorted).
- `visibleRowCount` — rows in the current pipeline result.
- `focusedCell` — focused cell coordinates or `undefined`.
- All signals are read-only; they update synchronously after each committed
  state change and never require RxJS.

### Two-way selection

`createSelectionBridge(api, destroyRef)` returns `{ selection, setSelection }`.
Writing calls `api.setSelection(ids)`; grid-side changes update the signal. A
re-entrancy guard converges the loop without infinite updates, so the bridge
is safe for `[(selection)]`-style parent bindings and zoneless apps.

### Injecting the grid API

`WarGridComponent` provides `WAR_GRID_API`; descendant components call
`injectWarGrid()` to reach the headless `GridApi` of the nearest grid. The
component also exposes `gridApi` and `gridElement` getters.

## OnPush and zoneless change detection (GRID-A02-F11)

`WarGridComponent` uses `ChangeDetectionStrategy.OnPush`. Angular only checks
the component when a signal input changes, an output emits, or `markForCheck()`
is called explicitly. Scroll, resize, and pointer events on the native
`<war-grid>` element do not trigger application-wide change detection.

### Zone policy

When `zone.js` is present, the component injects `NgZone` (optionally) and
registers its native DOM event listeners via `runOutsideAngular()`. This means
scrolling a large grid adds **zero** Angular CD cycles. Outputs (`cellClick`,
`selectionChange`) re-enter the zone automatically through Angular's `output()`
primitive, so the host view is updated exactly once per user event.

In zoneless applications (`provideZonelessChangeDetection`) the component works
without any changes — `NgZone` is `null`-injected and the listeners are attached
directly.

```ts
// Host with OnPush — only re-checked when signal inputs change.
@Component({
  standalone: true,
  imports: [WarGridComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <war-grid-angular
      [rowData]="rows()"
      (cellClick)="onCell($event)"
    ></war-grid-angular>
  `,
})
export class OnPushPage {
  readonly rows = signal([{ id: 1, name: 'Alpha' }]);
  onCell(e: CustomEvent): void { /* runs inside Angular zone */ }
}
```

