# @warlockcode/warui-react

React integration for WarUI. This scaffold exports the package version.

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
