# @warlockcode/warui-react

React 19 wrappers for the WarUI web components.

## Setup

```sh
npm install @warlockcode/warui-react @warlockcode/warui @warlockcode/warui-themes
```

Each generated wrapper registers the element it renders, so there is nothing else to import than the theme:

```ts
import '@warlockcode/warui-themes/tokens.css';
```

```tsx
import { WarButton, WarSwitch } from '@warlockcode/warui-react';

<WarButton variant="solid">Save</WarButton>;
```

Each wrapper also has its own subpath, the element tag without `war-`: `import { WarButton } from '@warlockcode/warui-react/button';`. Use it with esbuild and code splitting, which otherwise writes a chunk for every optional feature of every component reached from the package root. The root import keeps working, and Vite only needs that one.

Named slots are filled with children (`<WarCard><h3 slot="header">Title</h3></WarCard>`) or with the matching `*Content` prop (`headerContent`, `footerContent`).

Form wrappers are controlled with `value` (`values` for a multiple `WarComboBox`) and `onChange`, or uncontrolled with `defaultValue`; overlays with `open`, `controlled` and `onOpenChange`, or `defaultOpen`. On the server the wrappers render the bare element and its slots; the other props are applied in the browser. To test, see [Testing WarUI elements in your app](../../docs/product/testing-consumers.md).

## Optional features load on demand (2.0)

A component is a small core; its optional features are separate files that the component loads itself the first time you use one (for example, setting `mask` on `war-text-box`). Nothing to import or configure. Import `@warlockcode/warui/components/<component>/full` to load all of a component's features at once, for server rendering, preloading and tests.

Public methods of optional features are async. Await them:

```js
// 1.x
const rsi = chart.getIndicator('rsi');
// 2.0
const rsi = await chart.getIndicator('rsi');
```

In React, call these methods on the element ref and await them: `await ref.current.getIndicator('rsi')`. Props and events are unchanged: setting a prop that belongs to an optional feature loads it.

The full list of members that changed is in the "Upgrading to 2.0" section of the [root README](../../README.md#upgrading-to-20); the rules for contributors are in [CONTRIBUTING.md](../../CONTRIBUTING.md#component-weight-rules).

No React wrapper yet (use the `war-*` tag directly): `war-accordion`, `war-avatar-group`, `war-chip-group`, `war-chip-input`, `war-grid-group-panel`, `war-kanban`.

## Token bridge for Tailwind 4 and shadcn

Tailwind classes do not reach inside a shadow root, but CSS custom properties do. Map your variables onto `--war-color-*` once, in a stylesheet loaded after `tokens.css`:

```css
:root,
.dark {
  --war-color-surface: var(--background);
  --war-color-on-surface: var(--foreground);
  --war-color-primary: var(--primary);
  --war-color-on-primary: var(--primary-foreground);
  --war-color-secondary: var(--secondary);
  --war-color-on-secondary: var(--secondary-foreground);
  --war-color-neutral: var(--muted-foreground);
  --war-color-on-neutral: var(--background);
  --war-color-neutral-container: var(--muted);
  --war-color-on-neutral-container: var(--foreground);
  --war-color-danger: var(--destructive);
  --war-color-on-danger: var(--destructive-foreground, var(--background));
  --war-color-border: var(--input);
  --war-color-border-subtle: var(--border);
  --war-color-focus-ring: var(--ring);
}
```

- Tailwind 4 without shadcn: use the `@theme` names, for example `var(--color-blue-600)`. Tailwind only emits theme variables that are used, so declare the ones referenced only here with `@theme static`.
- Old shadcn variables that hold bare HSL channels need `hsl(var(--primary))`.
- Keep `.dark` in the selector: the references must resolve on the element that redefines your variables.
- `success`, `warning`, `info` and the `*-container` families keep the WarUI defaults unless you map them too.
- Inside your own shadow root (embeds), use `:host` instead of `:root` and add the content of `tokens.css` there with `:host` selectors.
- For anything a token does not cover, style the exposed parts with `::part()`.

## WarGrid React component (GRID-A02-F04)

```tsx
import { WarGrid } from '@warlockcode/warui-react';
import { defineWarGrid } from '@warlockcode/warui-core';

// Register the custom element once at app entry.
defineWarGrid();

function App() {
  const [rows, setRows] = useState([
    { id: '1', name: 'Alpha', price: 3 },
  ]);
  const ref = useRef<HTMLElement>(null);

  return (
    <WarGrid
      ref={ref}
      rowData={rows}
      columns={[
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ]}
      selectionMode="single"
      onCellClick={(e) => console.log(e.detail)}
      onSelectionChange={(e) => console.log(e.detail)}
    />
  );
}
```

### Props

| Prop | Type | Description |
|---|---|---|
| `rowData` | `readonly Row[]` | Rows to display |
| `columns` | `readonly WarGridColumn[]` | Column definitions |
| `rowHeight` | `number` | Row height in px |
| `theme` | `string` | Theme name (`'light'` or `'dark'`) |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | Selection mode |
| `getRowId` | `(row, index) => string \| number` | Stable row identity |
| `onCellClick` | `(event: CustomEvent) => void` | Cell click callback |
| `onSelectionChange` | `(event: CustomEvent) => void` | Selection change callback |
| `ref` | `Ref<HTMLElement>` | Access the native element (`.api` = `GridApi`) |

### Prop diffing

Only changed config keys (`columns`, `rowData`, `getRowId`) are written to the
native element on each render. Simple props (`theme`, `rowHeight`, `selectionMode`)
are written whenever they are defined. Callback identity changes do not
resubscribe — the latest callback is captured by ref.

### Supported React versions

React 19+ (uses `forwardRef`, `useLayoutEffect`, `useCallback`, `useRef`).
