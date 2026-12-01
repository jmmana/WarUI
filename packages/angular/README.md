# @warlockcode/warui-angular

Angular integration for WarUI. This scaffold exports the package version.

The Angular adapter builds as an Angular Package Format library with
partial Ivy compilation. Use the built `dist/` directory for package
inspection. The generated test fixture is compiled separately for tests
and is outside the public entry point.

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
