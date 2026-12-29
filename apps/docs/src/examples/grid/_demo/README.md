# WarGrid demo helper: how to write a Grid example

Every WarGrid example in the docs portal must show a **real grid**: a table with a
sortable header, zebra rows, vertical and horizontal scroll, row selection and
inline editing, with a status bar above it and the feature's own state or log
next to it. Do not render loose buttons, lists or `<pre>` blocks on their own.
The reference for the look and feel is the UI-Grid tutorial layout ("Demo" with
"Data Length: 500" and "Last Cell Edited" above the grid, source below).

The helper lives in `apps/docs/src/examples/grid/_demo/` and is not an example
itself (the portal only loads `examples/<component>/*.ts`, one level deep).

| File        | What it gives you                                                                                                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`  | `mountGridDemo(target, options)`, `createPeopleGrid(count, options)` and re-exports                                                                                                |
| `people.ts` | `createPeople(count = 500, seed)`: deterministic people rows; `peopleColumns`; `peopleEditable`                                                                                    |
| `view.ts`   | `mountGridView(container, grid, options)`: creates the published `<war-grid>` element from `@warlockcode/warui-core` and hands it the grid. The docs have no renderer of their own |
| `styles.ts` | Styles of the chrome around the grid (status bar, toolbar, panel). The grid's own styles ship with the package (`wg-*` classes, `--war-grid-*` tokens)                             |

## Recipe

```ts
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

export default {
  featureId: 'GRID-Axx-Fyy',
  // title, description, expectedBehavior, api, sources: as before
  render(target) {
    // 1. Create the grid with the options the feature needs. 500 people by default.
    const grid = createPeopleGrid(500, { history: { limit: 50 } });

    // 2. Mount the demo: status bar, toolbar, the grid itself and a panel.
    const demo = mountGridDemo(target, { grid });

    // 3. The feature's own controls go in the toolbar (styled, labelled).
    demo.button('Undo', () => grid.undo());
    demo.toggle('Track changes', true, (on) => {
      /* ... */
    });
    demo.select(
      'Mode',
      [
        ['a', 'Option A'],
        ['b', 'Option B'],
      ],
      (value) => {
        /* ... */
      },
    );
    demo.input('Filter', { type: 'search' }, (text) => {
      /* ... */
    });

    // 4. What the feature produces goes in the panel, never instead of the grid.
    const result = demo.output('Undo result', 'Nothing to undo', 'History'); // role=status, named
    const json = demo.code('Persisted state'); // <pre> box
    const log = demo.log('Grid event log'); // role=log list
    grid.on('sortChanged', () => log.add('sortChanged'));

    // 5. Extra values for the status bar above the table (not live regions).
    const version = demo.stat('Version', '0');
    grid.subscribe(
      (s) => s.version,
      (v) => version.set(String(v)),
    );
  },
} satisfies Example;
```

### Options of `mountGridDemo`

| Option                           | Default                                     | Use it for                                                                                   |
| -------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `grid`                           | a new 500-row people grid                   | Show the instance your feature configured                                                    |
| `data`, `columns`, `gridOptions` | people                                      | Let the helper create a grid with other rows or options                                      |
| `label`                          | `'People'`                                  | Accessible name of the `role="grid"` element                                                 |
| `height`                         | `400`                                       | Height of the scrolling area in px                                                           |
| `selection`                      | `'multiple'`                                | `'single'`, `'multiple'` or `'none'` (click, Ctrl/Cmd+click, Shift+click, Space, Ctrl/Cmd+A) |
| `editable`                       | `peopleEditable` for people, otherwise none | Column ids that open an editor (double-click, Enter, F2 or typing)                           |
| `getRows`                        | `grid.getVisibleRows()`                     | Engines that keep their own row model                                                        |
| `cellClass`                      | none                                        | Highlight cells (changed, invalid, flashed)                                                  |
| `isRowSelected`, `onRowActivate` | grid selection                              | Features that own selection (selection engine, checkbox column)                              |
| `onEdit`, `onEditRejected`       | none                                        | React to committed or refused edits                                                          |
| `onActiveCellChange`             | none                                        | Show the active cell (`rowIndex` -1 is the header)                                           |
| `hideStatus`                     | `false`                                     | Hide "Data Length / Last Cell Edited"                                                        |

The returned object also has `setGrid(next)` (swap the instance, for example after
`dispose()` or a rebuild), `refresh()`, `box(title)`, `view` and `destroy()`.

### What the grid does for you

- Reads only the public `GridApi`: `getColumns`, `getVisibleRows`, `getCellValue`,
  `getRowNode`, `isSortable`, `toggleSort`, `getAriaSort`, `setSort`, `setSelection`,
  `setColumnWidth`, `subscribe`, `onDispose`, and `createCellEditing` for edits.
  Columns sort only when the grid says they are sortable
  (`createPeopleGrid` sets `defaultColDef: { sortable: true }`).
- Redraws on every committed state change, so header clicks, selection and edits
  show up in your panel through the same subscriptions the feature demonstrates.
- Windowed rendering (only visible rows plus overscan are in the DOM), so 10,000
  rows stay fast. Tests must not expect off-screen rows in the DOM: check
  `aria-rowcount` or the panel instead.
- Accessibility: `role="grid"` with `aria-rowcount`, `aria-colcount`,
  `aria-multiselectable`, `aria-rowindex`, `aria-colindex`, `aria-sort`,
  `aria-selected`; one tab stop; arrows, Home/End, Ctrl+Home/End, PageUp/PageDown;
  Enter or Space on a header sorts (Shift adds a sort key), Shift+Left/Right on a
  header resizes; the editor is labelled "Column, row id"; the grid is
  `aria-live="off"` inside the docs stage.
- Shows "This grid instance was disposed." over the body after `dispose()`.

### Naming pitfalls

- Panel boxes are `role="group"` named by their title, and `demo.code(title)` names its `<pre>` with the
  same title. Pick box titles that differ from control labels, or `getByLabel` matches two elements.
- "Last Cell Edited" is an `<output>` (role status): always name a status in specs.
- Custom buttons inside a box can reuse the toolbar look with `className = 'wgd-btn'`.

### Rules

1. Use `createPeopleGrid` or `mountGridDemo` defaults unless the feature needs a
   specific shape of data; then pass `data` and `columns` (still a real grid).
2. Keep every existing accessible name that tests rely on (`demo.output(name)`,
   button labels). Update the spec when a label must change, never delete coverage.
3. Do not add a second set of styles or a second renderer: the grid is the
   package's (`wg-*` classes, `--war-grid-*` tokens) and the helper's `wgd-*`
   classes only style the chrome around it. A feature the renderer lacks is
   added to `packages/core/src/grid/view/`, never drawn in the docs.
4. Verify with Playwright screenshots in light and dark before opening the PR.

## Several files per framework

A value of `sources` is one string or a list of files. `sharedSources` follow the
files of every framework. Names are unique and say what the file holds, and
`lang` is one of ts, tsx, js, html, css, vue, razor, cs, json or bash; the build
stops on a bad list and names the module.

```ts
sources: {
  html: [
    { name: 'index.html', lang: 'html', code: page },
    { name: 'main.ts', lang: 'ts', code: script },
  ],
  react, angular, vue, blazor,
},
sharedSources: [{ name: 'styles.css', lang: 'css', code: styles }],
```
