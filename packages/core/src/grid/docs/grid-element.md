# WarGrid element architecture

Status: accepted for the Grid, 2026-12-08. Scope: how `<war-grid>` is built and
what the docs are allowed to render.

## Problem

Three renderers existed:

| Renderer                                             | Where                     | State before this decision                                                                                                                  |
| ---------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `<war-grid>` (`grid/element.ts`)                     | `@warlockcode/warui-core` | Thin mount of `mountGrid`: header and cells, click selection. No sorting UI, editing, virtualization or keyboard                            |
| `<war-grid-view>` (`grid/framework-adapter/`)        | `@warlockcode/warui-core` | Adapter conformance view for the framework wrappers. Same limits                                                                            |
| `mountGridView` (`apps/docs/.../grid/_demo/view.ts`) | docs only                 | The only complete one: virtual rows, sticky header, sort, resize, selection, inline editing, pinned rows and columns, spans, keyboard, ARIA |

All 552 Grid examples ran on the third one, so an application could not use
what the docs showed without writing its own renderer.

## Decision

1. **One renderer, in the package.** `mountGridView(container, grid, options)`
   lives in `packages/core/src/grid/view/` and is exported from
   `@warlockcode/warui-core`. It draws a headless `GridApi` and reads only its
   public methods. The docs helper imports it; it no longer has a renderer.
2. **One element.** `<war-grid>` (`defineWarGrid()`) is the public element. It
   owns a `GridApi` built from `columns` and `rows` (or takes an existing one
   through `grid`) and draws it with `mountGridView`. No third element is added;
   `<war-grid-view>` stays as the adapter conformance fixture.
3. **Light DOM, scoped classes.** The grid renders into the light DOM of its
   host with `wg-` prefixed classes. Reasons: cell renderers, `cellClass` and
   `rowClass` take application markup and classes, which must be styleable by
   the application's own CSS; ARIA id references (`aria-labelledby`,
   `aria-describedby`, `aria-activedescendant`) do not cross shadow roots; and
   tokens and density attributes reach the grid without extra plumbing. The
   stylesheet is injected once per tree (document head, or the shadow root that
   contains the grid) and accepts a CSP nonce.
4. **Tokens only.** Colors come from `--war-grid-*`, then `--war-color-*`, then
   a CSS system color (`Canvas`, `CanvasText`, `Highlight`). No color literals.
   Dark mode, high contrast and density follow the theme attributes on any
   ancestor.
5. **Features are options, not forks.** Sorting, resizing, selection and
   editing are built in. Filtering, pagination, grouping and tree rows are
   headless kits today, wired by helpers in the docs (`_demo/*-demo.ts`)
   through renderer hooks (`getRows`, `renderCell`, `headerExtras`,
   `rowClass`...). They move into the element as declarative properties, one PR
   per feature. Until a feature has moved, its examples still run on the real
   renderer but the wiring is example code.
6. **Bundle.** The renderer has no dependencies beyond the grid core and is
   tree-shakeable (`sideEffects: false`). `defineWarGrid()` registers the
   element on demand; importing the core registers nothing. Importing
   `@warlockcode/warui` registers it like every other component.
7. **Framework re-renders.** Every setter ignores an equal value (same
   reference, or the same own values for `columns`, `config`, `gridOptions`
   and `viewOptions`), so a wrapper that assigns all props on each render does
   not rebuild the grid or lose sorting, widths and focus.

## Public surface

Renderer: `mountGridView`, `GridView`, `GridViewOptions`, `GridViewTexts`
(`defaultGridViewTexts` for translations), `gridViewCss`,
`ensureGridViewStyles`.

Element, after `defineWarGrid()`:

| Property                | Attribute        | Meaning                                                                                                                                                                                                                  |
| ----------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `columns`               |                  | `WarGridColumn[]`: every core column option plus `editable` and `pinned`                                                                                                                                                 |
| `rowData`               |                  | Rows. A new array keeps sorting, widths and history                                                                                                                                                                      |
| `config`                |                  | Serializable `GridConfig` (`columns`, `rowData`, `getRowId`)                                                                                                                                                             |
| `gridOptions`           |                  | Extra `createGrid` options: plugins, history, `defaultColDef`                                                                                                                                                            |
| `grid`                  |                  | Shows an existing `GridApi`; the element never disposes it                                                                                                                                                               |
| `viewOptions`           |                  | Renderer hooks: `renderCell`, `cellClass`, `rowClass`, pinned rows, spans, `texts`                                                                                                                                       |
| `selectionMode`         | `selection-mode` | `none` (default), `single`, `multiple`                                                                                                                                                                                   |
| `pageSize`, `pageIndex` | `page-size`      | Client paging with a pager under the grid                                                                                                                                                                                |
| `filterable`            | `filterable`     | A filter box under every header (contains, case-insensitive, on the shown text)                                                                                                                                          |
| `pagination`            |                  | `WarGridPaginationOptions` (`createPagination` options); turns paging on. `paginationApi` is the kit                                                                                                                     |
| `filters`               |                  | `WarGridFilterOptions`: the typed `createFilterStore` (operators, groups, set filter, fuzzy quick search, external predicate). `filterApi` is the store                                                                  |
| `filterModel`           |                  | Filter text per column id                                                                                                                                                                                                |
| `quickFilter`           | `quick-filter`   | Keeps rows where any cell contains the text                                                                                                                                                                              |
| `grouping`              |                  | `WarGridGroupingOptions`: group by, display mode, subtotals, grand total, group sort, `columnMenu`, `checkboxes`, `renderGroup`, `texts`. Columns take `aggregate` and `groupable`                                       |
| `treeData`              |                  | `WarGridTreeOptions`: parent ids or paths, expansion, lazy children, filter mode, selection, aggregates, `checkboxes`, `texts`                                                                                           |
| `detail`                |                  | `WarGridDetailOptions`: master-detail panel under a row (`render`, `load`, `height`); works with or without `treeData`                                                                                                   |
| `treeApi`, `detailApi`  |                  | The `createTreeGrid` kit and the `createDetailPanels` controller while set                                                                                                                                               |
| `groupingApi`           |                  | The `createRowGrouping` kit while grouping is on: `expandAll`, `collapseAll`, `setGroupBy`, `setFilter`...                                                                                                               |
| `validation`            |                  | `WarGridValidationOptions`: `rules`, `validators`, `warnings`, `rowValidators`, `gridValidators`, `trigger`, `invalidEdit`, `savePolicy`, `summary`. `validationApi`: `validate`, `save`, `setServerErrors`, `getIssues` |
| `changes`               |                  | `WarGridChangesOptions`: pending changes, undo, validated paste, `sync` (rollback, retry, conflicts, log). `changesApi` while set                                                                                        |
| `sideBar`               |                  | `true` or `WarGridSideBarOptions`: `position`, `panels` (`columns`, `filters`, your own), `defaultPanel`, `width`, `minWidth`, `maxWidth`, `resizable`, `hiddenByDefault`                                                |
| `commands`              |                  | `WarGridCommand[]`: `id`, `label`, `category`, `shortcut`, `isEnabled`, `run`, `allowInEditor`                                                                                                                           |
| `commandPalette`        |                  | `true` or `{ shortcut, maxResults, recentCount, global }`; `Mod+K` by default                                                                                                                                            |
| `menuOptions`           |                  | `{ typeahead, loop, touch: { longPressMs, presentation, sheetBreakpoint } }` for every grid menu                                                                                                                         |
| `persistence`           |                  | `{ key, storage, include }`: keeps the chrome state in `localStorage`, `sessionStorage` or your own storage                                                                                                              |
| `toolbar`               |                  | `WarGridToolbarOptions`: `search`, `density`, `columns` chooser, `export`, `items`                                                                                                                                       |
| `statusBar`             |                  | `true` or `WarGridStatusBarOptions`: row count, selection count, sum and average of selected rows, `custom` panels                                                                                                       |
| `headerMenu`            |                  | `true`, or a function that edits the default sort and visibility items                                                                                                                                                   |
| `contextMenu`           |                  | Function returning the items of a cell menu (right click, Shift+F10)                                                                                                                                                     |
| `emptyRows`             | `empty-rows`     | Rules empty rows down to the bottom of a short grid                                                                                                                                                                      |
| `locale`, `localeText`  | `locale`         | Language of every built-in text (`en`, `es`; defaults to the closest `lang`) and per-key overrides (`WarGridTexts`)                                                                                                      |
| `height`                | `height`         | Scrolling area in px, default 400                                                                                                                                                                                        |
| `autoHeight`            | `auto-height`    | As tall as its rows, up to `height`, where it scrolls; an empty grid keeps room for its message                                                                                                                          |
| `rowHeight`             | `row-height`     | Sets `--war-grid-row-height`                                                                                                                                                                                             |
| `label`                 | `label`          | Accessible name of the grid                                                                                                                                                                                              |
| `theme`                 | `theme`          | Sets `data-war-theme` on the host: `light`, `dark`, `high-contrast` or `auto`                                                                                                                                            |
| `density`               | `density`        | `compact`, `standard` or `comfortable` rows; the toolbar density list changes the same setting                                                                                                                           |
| `api`, `view`           |                  | The `GridApi` and the `GridView`, while connected                                                                                                                                                                        |

`serverData.mode` picks how server rows arrive: `pages` (default), `infinite`
(the next block is appended while scrolling; `totalCount` may be `NaN` and a
short block ends the list) or `window` (the scrollbar covers `totalCount`, only
the blocks in view are requested and `maxCachedBlocks` are kept). Sort and
filter changes start over. `subscribe(push)` streams `{ update, add, remove }`
by row id; in `window` and `pages` an addition or removal reloads the rows in
view. Browsers limit the height of a scrolling area, so `window` suits up to
about 400,000 rows at the default density.

`columns[].group` takes a path (`['2027', 'Q1']`) for nested header bands.
`columnGroups['2027/Q1'] = { collapsible, collapsed }` adds a button (Alt+Left
and Alt+Right on a header); `toggleColumnGroup(key)` does the same and
`war-column-group-change` reports it. A collapsed group follows
`columns[].groupShow` (`open` or `closed`), or keeps its first column. Sorting,
widths and scroll are kept.

`spreadsheet` (or `{ paste, fill, clear, summary }`) selects a cell range by
drag, Shift+click or Shift+arrows, copies and pastes tab-separated text, fills
with Ctrl/Cmd+D and Ctrl/Cmd+R, clears with Delete and shows count, sum and
average (`war-range-change`). Only `editable` columns are written; each write is
validated and reported like an inline edit, and with `changes` it joins the
pending changes and undo. It is off with `grouping` and `treeData`.

The range also has a fill handle (drag to repeat or continue a number, date,
weekday, month or text series; double click to fill down beside the data next
to it), Ctrl/Cmd+X to cut, Ctrl/Cmd+A to select all and Ctrl/Cmd+Shift+arrows to
jump to the edge of the data. Copied strings that look like formulas get a
leading quote (`formulaGuard: false` turns it off). `aggregates` picks what the
summary shows, including `min` and `max`. `fillHandle`, `cut` and `selectAll`
can be switched off.

`formulas` (or `{ columns, maxFormulaLength, maxAstDepth, maxRangeCells }`)
calculates, in the columns that opt in, cells whose value starts with `=` (GRID-A13): arithmetic,
comparisons, `&`, `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `ABS`, `ROUND`, `IF`,
`AND`, `OR`, `NOT`, `CONCAT` and `LEN`. `A1` is the first column of `columns` in
the first row of `rowData`; sorting and filtering do not move references.
Sorting, filtering, totals and export use the results, the editor opens on the
formula, and errors show as `#DIV/0!`, `#NAME?`, `#REF!` or `#CYCLE!`. The text
is parsed, never run (no `eval`), and the engine is a separate chunk loaded only
when the property is set. **Evaluation is opt-in per column**: list the ids in
`formulas.columns` or set `allowFormulas: true` on the column
(`allowFormulas: false` wins over the list). Everything else stays literal text,
even with `formulas={true}`. Never opt in a column that holds untrusted text: a
formula there can read any other cell of the grid.
Filling down or right (handle, Ctrl+D, Ctrl+R) and pasting what the grid itself copied move the relative references of a formula (`$A$1`, `A$1` and `$A1` stay
anchored; a reference pushed off the sheet gives `#REF!`). Text pasted from elsewhere is never shifted. Validation sees the formula
text. Not combined with `grouping`, `treeData`, `detail`, `serverData` or an
external `grid`.

`pivot` (`{ rows, columns, values: [{ columnId, aggregate }], expandedDepth,
grandTotal, blankLabel, grandTotalLabel }`, GRID-A18) summarizes `rowData`: the
`rows` fields become levels that open and close (button, Enter, Left and
Right), each distinct value of the `columns` fields becomes a column under its
headers, and every cell aggregates the `values`. `format` and `valueFormatter`
of the value column apply. The code is a separate chunk loaded only when the
property is set. A new `rowData` array rebuilds the summary; mutating rows does
not. Summary cells are read-only and unsorted, filters act on the summary rows,
and a column can appear once in `values`. Not combined with `grouping`,
`treeData`, `detail`, `serverData`, `changes`, `formulas` or an external `grid`.

`columnVirtualization` (or `{ overscan }`, attribute `column-virtualization`)
draws only the columns in view, two more on each side, the pinned ones and the
active one; `aria-colcount` and `aria-colindex` still describe all of them.
Columns need no measuring: widths come from `columns[].width` (140 px by
default). With column groups the header keeps every cell.

`caption` shows a title above the grid and names it when there is no `label`;
`description` is read with the name (`aria-describedby`); `announce` speaks the
sort order and the row count after filtering, in the language of `locale`. All
three are also attributes. Roles, `aria-rowcount`, `aria-colcount`, `aria-sort`
and the keyboard pattern are always on.

`columns[].format` (`{ type: 'number' | 'currency' | 'date', currency,
currencyField, options }`) shows values with `Intl` in the language of `locale`
and follows it when it changes; sorting still uses the raw value and a
`valueFormatter` wins. For right-to-left languages set `dir="rtl"` on the
element or an ancestor: columns, pinning, resizing and arrow keys mirror. Built-in
texts are English and Spanish; other languages pass them in `localeText` and
`viewOptions.texts`.

Slow `valueGetter`s are cached with `gridOptions.valueCache` (every getter
column) or `columns[].cacheValue` (one column): a getter then runs once per row
until the row object changes. `expireOn: 'anyChange'` is for getters that read
other rows, `'manual'` keeps values by row id until
`api.clearValueCache(rowIds?)`. Clearing does not re-sort; call
`element.refresh()` to redraw.

Two bindings connect kits that own their rows or columns:
`attachColumnLayout(element, { rows, columnDefs, columns })` (widths, order,
pinning, visibility, group headers over `createColumnLayout`) and
`attachPopupEditing(element, { rows, fields })` (editors, validation messages,
Tab/Enter over `createEditStore`, with `createInputEditor` and
`createChoiceEditor`).

With `validation.invalidEdit: 'block'` (default) a refused value is never
written: the checks run before the write, and asynchronous ones hold it until
they pass. Hiding a column calls `api.setColumnsHidden`, so the grid keeps its
sorting, widths, filters, selection and scroll.

`changes` compares the rows against a confirmed baseline, so a value typed back
is clean again. A new `rowData` array is a new baseline. `sync.send(change,
{ signal, attempt, version })` stores one row; reject with `{ status, message,
server, errors }`. The log stays in memory and is never sent anywhere.

Rows need a stable id: `gridOptions.getRowId` (or `config.getRowId`), or an `id`
field. When every row has a distinct `id` (text or number) the grid uses it, so
selection, events (`rowId`) and pending changes follow a row through a refreshed
or reordered `rowData`. Without one a row is known
by its position, which a deletion shifts. When `send` resolves with a row that
has another id (a key assigned by the server), the row and its history follow
it. Assigning a new `changes` object with the same shape, as a framework does on
every render, keeps the pending changes and the history; only adding or removing
`sync` starts again. With `sync.mode: 'auto'` a value is sent after its
validators ran. `changes` cannot be combined with `grouping`, `treeData` or
`detail`, which replace the rows of the grid: the element reports `war-error`.

`validationFromJsonSchema(schema)` and `validationFromAnnotations(metadata)`
return parts of `validation`; Angular validators come from
`@warlockcode/warui-angular/validators`.

| JSON Schema keyword                                                                        | Becomes                                   |
| ------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `type`, `minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `enum`, `format: email` | cell rules                                |
| `required`                                                                                 | `required` rule                           |
| `dependentRequired`                                                                        | row validator                             |
| anything else                                                                              | listed in `unsupported` (`strict` throws) |

The DataAnnotations contract is `{ version: 1, fields: { name: [{ type,
errorMessage, ...parameters }] } }` with `Required`, `Range` (`minimum`,
`maximum`), `StringLength` (`maximumLength`, `minimumLength`), `MinLength` and
`MaxLength` (`length`), `RegularExpression` (`pattern`) and `EmailAddress`.

Methods: `refresh()`, `startEditing(rowId, columnId)`, `stopEditing(cancel?)`,
`scrollToRow(index)`, `focusRow(rowId, columnId?)`, `focus()`,
`registerCommand(command)`, `unregisterCommand(id)`, `executeCommand(id, args?)`,
`openCommandPalette()`, `openToolPanel(id)`, `closeToolPanel()`,
`getOpenedToolPanel()`, `refreshToolPanel(id)`, `exportData(format, options?)`,
`getChromeState()`, `applyChromeState(state)`.

### Menus, sidebar, commands and export

Every grid menu is an ARIA menu with one item in the tab order, arrows, Home,
End, typeahead, Escape and Tab. `PopupMenuItem` takes `separator`, `shortcut`
and `command`. A long press opens the menu on touch screens; under
`sheetBreakpoint` it is a bottom sheet whose submenus open as their own view.
In a popover a submenu is listed indented under its parent, not as a flyout.

A command is written once (`commands` or `registerCommand`) and is used by its
`shortcut`, by the palette, by a menu item (`{ id, label: '', command }`) and by
a toolbar item (`{ id, command }`): they share its label and enabled state.
`builtInCommandIds` lists the built-in ones (columns, sorting, filters,
density, panels, export). Shortcuts do not fire in a cell editor unless
`allowInEditor` is set.

The `columns` panel hides, shows and reorders columns (reordering assigns
`columns`, so it needs that property) and, while `grouping` is set, adds and
removes row groups with buttons; it has no drag and drop and no column tree.
The `filters` panel edits `filterModel`, the same model as the filter row; it
does not host the typed filters of `filters`. There is no pivot panel; set `pivot`.

`exportData` and `toolbar.export` write CSV, TSV and JSON themselves and load
the XLSX writer on demand. In CSV, TSV and clipboard text, a text value that a
spreadsheet would run as a formula (`=`, `+`, `-`, `@` first) gets a leading
quote; numbers and dates are untouched and `formulaGuard: false` turns it off. `onBeforeExport` cancels any format and replaces the
rows of all but XLSX.

`getChromeState()` returns `{ version: 1, density, sideBar: { open, width },
recentCommands }`. A state of another version is ignored. With `persistence` it
is written 300 ms after the last change and read once when the element
connects. Nothing is sent over the network.

The footer shows the row range. `viewOptions.footer: true` adds the keyboard
hints (how to edit, select and sort) and `false` removes the footer.

Events (bubbling, composed): `war-cell-click`, `war-selection-change`,
`war-sort-change`, `war-filter-change`, `war-page-change`, `war-cell-edit`, `war-active-cell-change`, `war-group-change`,
`war-group-expand-change`, `war-tree-expand-change`, `war-validation-change`,
`war-changes-change`, `war-save-error`, `war-menu-open`, `war-menu-focus`,
`war-tool-panel-change`, `war-tool-panel-resize`, `war-command-execute`,
`war-export`, `war-chrome-state-change`, `war-error`.
`war-before-cell-edit` (`rowId`, `columnId`, `oldValue`, `newValue`) fires
before an inline edit or spreadsheet write; `preventDefault()` keeps the old
value.

In TypeScript, `addEventListener` on a `WarGridElement<Row>` types the detail of
the events listed in `WarGridEventMap` (`war-cell-edit` carries `row: Row`), so
`event.detail` needs no cast. An edit never writes into the objects of
`rowData`: the edited row is `event.detail.row`, and `api.getState().rows` has
every row as the grid shows it.

`syncGroup` (attribute `sync-group`) links grids of the same document or shadow
root: they mirror selection (by row id), sorting (by column id), filters and
scroll. `syncOptions` (`selection`, `sort`, `filter`, `scroll`) switches any of
them off.

In Blazor, `Columns`, `RowData`, `Config` and `FilterModel` are `JsonElement`
values (`JsonSerializer.SerializeToElement`); functions such as formatters need
JavaScript.

Public tokens: `--war-grid-bg`, `--war-grid-fg`, `--war-grid-line`,
`--war-grid-border`, `--war-grid-header-bg`, `--war-grid-header-fg`,
`--war-grid-row-alt-bg`, `--war-grid-row-hover-bg`, `--war-grid-selected-bg`,
`--war-grid-selected-fg`, `--war-grid-accent`, `--war-grid-focus-ring`,
`--war-grid-focus-width`, `--war-grid-radius`, `--war-grid-row-height`,
`--war-grid-cell-padding-inline`, `--war-grid-font-family`,
`--war-grid-font-size`. `--wg-*` custom properties are internal.

## Migration order

1. Move the renderer into the package; docs import it. (done)
2. Rebuild `<war-grid>` on the renderer; the docs helper mounts `<war-grid>`. (done)
3. Declarative filtering, pagination and pinned columns on the element. (done)
   Grouping: done (`grouping`, `groupingApi`; the element owns the kit and the
   display rows, the grid is rebuilt when the group columns change). Tree rows and master-detail: done (`treeData`, `detail`, `treeApi`,
   `detailApi`; they cannot be combined with `grouping`). Pager texts
   (`texts.pagerFirst`, `pagerPrevious`, `pagerNext`, `pagerLast`, `pagerButton`,
   `pagerStatus`), `pagination` and `filters`: done; the filter (A10) and
   pagination (A11, A19) examples set them.
4. Register `<war-grid>` in `@warlockcode/warui` (`components/grid/war-grid`),
   with its types and manifest entry. (done)
5. Framework wrappers. (done) `WarGrid` in React, Vue and Blazor and
   `war-grid-angular` in Angular all render `<war-grid>` with every property and
   event. Vue and Blazor use the generated wrapper; React adds `getRowId` and
   `headerName` over it; Angular stays hand-written for `provideWarGrid` and
   `injectWarGrid`. `<war-grid-view>` and `useWarGrid` remain as the headless
   adapter kernel (`framework-adapters.md`).

## Example snippets

The code tab of a Grid example is a self-contained script: it imports from
`@warlockcode/warui-core`, builds `<war-grid>` inside an element called
`target` and creates its own data and controls. `lib/grid-snippet.ts` wraps it
for each framework tab. `lib/grid-snippets.test.ts` rejects docs-only helpers
and runs the rewritten snippets as they are shown.

## Server data (GRID-A04)

`serverData` makes the server sort, filter and page. The element sends `sort`,
`filterModel`, `quickFilter`, `pageIndex`, `pageSize` and an `AbortSignal` to
`load`, which returns the page `rows` and the `totalCount`.

```ts
grid.serverData = {
  load: async ({ sort, filterModel, pageIndex, pageSize, signal }) => {
    const response = await fetch('/orders/search', {
      method: 'POST',
      body: JSON.stringify({ sort, filterModel, pageIndex, pageSize }),
      signal,
    });
    return response.json(); // { rows, totalCount }
  },
  pageSize: 50,
};
```

Filter typing waits `debounceMs` (250). A newer request aborts the older one. A
loading or error overlay with a retry covers the grid, `war-server-state-change`
reports each step and `refreshServerData()` asks again. Not combined with an
external `grid`, `grouping` or `treeData`. Scrolling through unloaded windows is
not on the element yet: use `createGrid` with `rowModel: 'remote'`.

## Typed editors and column groups

`columns[].editorOptions` may be a function of the row, for cascading choices.
`columns[].headerClass` is a class name or a rule over the shown rows. The
export option `loadRows` fetches every row of a server-backed grid.

An `editable` column picks its input with `editor`: `text` (default), `number`,
`date` (values are `YYYY-MM-DD` text), `select` (with `editorOptions`),
`checkbox` or `textarea`, which opens as a popup where Shift+Enter adds a line.
Number and boolean values keep their type.

Adjacent columns with the same `group` share one header over them. There is one
level of groups, without collapsing.

```ts
grid.columns = [
  {
    id: 'state',
    field: 'state',
    group: 'Assignment',
    editable: true,
    editor: 'select',
    editorOptions: ['Open', 'Done'],
  },
];
```
