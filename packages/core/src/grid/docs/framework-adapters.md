# Thin framework adapters over one core (GRID-A01-F27)

Every framework binding of the headless grid is a thin layer over one kernel,
`createGridAdapter`. The kernel owns the core instance, the prop-to-option
diff, the deferred disposal and the reference ARIA grid view. Bindings map
their framework props to the kernel and nothing else.

| Binding       | Import                                               | Notes                                                                                                                             |
| ------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Web Component | `defineWarGridView()` from `@warlockcode/warui-core` | `<war-grid-view>`; properties plus `label`, `page-size`, `page-index`, `selection-mode` attributes; fires `war-grid-view-change`. |
| React         | `useWarGrid(props)` from `@warlockcode/warui-react`  | Returns `{ ref, adapter, view }`; put `ref` on the host element.                                                                  |

`adapter.getApi()` returns the headless `GridApi` behind either binding, so
saved views (`exportState`), plugins and tests move between them unchanged.

Applications that want the complete grid use `<war-grid>` or its wrappers
(`WarGrid` in React, Vue and Blazor, `war-grid-angular` in Angular), which do
not go through this kernel. See `grid-element.md`.

## Responsibilities and prohibitions

Adapters may: read framework props, call `adapter.update(props)`, attach the
kernel to a host element, detach it on unmount, pause notifications for
keep-alive caches and forward `subscribe` snapshots to framework reactivity.

Adapters must not sort, filter, select, page or build row models, call core
commands directly, or render grid markup. A source check
(`adapter-prohibitions.test.ts`) fails the build if they do.

## Prop-to-option diff rules

`diffGridProps(previous, next)` produces the minimal patch that
`adapter.setOptions(patch)` applies in one core batch:

- `rows` and `getRowId` compare by reference (immutable data).
- `columns` and `sort` compare item by item with a shallow key compare, so
  inline literals re-created by every render produce no patch.
- `selection` compares ids in order; scalars use `Object.is`.
- A key that disappears is patched to `undefined` (its default).
- `rows` → `setRows`, `sort` → `setSort`, `pageSize`/`pageIndex` →
  `setPipeline`, `selection` → `setSelection`, `label` → view refresh.
- Structural keys (`columns`, `getRowId`, `selectionMode`) rebuild the core:
  uncontrolled sort and selection are carried over with
  `exportState`/`importState`, and controlled props win.

## Lifecycle

`attach(container)` creates the core on first use and renders the view.
`detach()` schedules disposal for the next microtask; an `attach` before then
cancels it. This makes React StrictMode double mounts and custom elements moved
within the DOM reuse one core, while a real unmount disposes it.
`setActive(false)` keeps the core and pauses notifications.

## Conformance suite

`runGridAdapterConformance(harness)` runs the same scenarios against any
binding: initial render against a headless reference, a sort change as one
minimal patch, a page size change, equal props producing no patch, a
structural rebuild that keeps the sort, keyboard sorting and selection, ARIA
markup identical to the reference view, and disposal on unmount. The core,
Web Component and React (including StrictMode) bindings run it in unit tests,
and the live demo runs it in the browser.

## Accessibility

Adapters never alter the ARIA output: the kernel's view renders the WAI-ARIA
grid pattern (`role="grid"` with an accessible name, `aria-rowcount`,
`aria-colcount`, `aria-rowindex`, `aria-colindex`, `aria-sort` on the sorted
header, `aria-selected` and `aria-multiselectable`), one tab stop with arrow
keys, Home/End, Enter or Space on a header to sort and Space on a row to
select. The conformance suite compares the markup with the reference view and
the e2e spec runs axe on the live demo.
