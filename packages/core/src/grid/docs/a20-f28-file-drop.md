# GRID-A20-F28: Load data by dropping a file on the grid

An empty grid shows a drop zone with a Browse button. Dropping (or browsing) a CSV, JSON or Excel file runs it through the import pipeline: parser registry, header mapping, validation (`validateImport`), the safe-import guards (`sanitizeGridImport`) and `grid.commitImport` as one batch and one undoable history entry. A rejected file shows a reason and leaves the data untouched.

## API

```ts
import { attachFileDrop } from '@warlockcode/warui-core';
const drop = attachFileDrop(grid, gridElementContainer, {
  accept: ['.csv', 'text/csv'], // default: every registered import parser
  maxSize: 5 * 1024 * 1024,     // bytes, default 10485760; checked before reading
  overlay: true,                // overlay on dragover of a non-empty grid
  onMultiple: 'reject',         // or 'first'
  mode: 'append',               // or 'replace'
  parseFile: async (file) => rows, // optional: replaces built-in parsing
  messages: { 'fileDrop.browse': 'Examinar' },
});
drop.open();    // browse
drop.destroy();
grid.on('fileDrop', (e) => { e.preventDefault(); /* handle e.file yourself */ });
```

- `attachFileDrop(grid, target, options)` returns `{ element, open(), loadFile(file), update(options), destroy() }`. `target` must contain the grid; it gets `position: relative` when static.
- `fileDrop` event `{ file, preventDefault(), defaultPrevented }` is emitted (via `grid.notifyFileDrop`) after type and size checks and before reading. A handler that calls `preventDefault()` skips the default load.
- Without `parseFile`, the file is read as an `ArrayBuffer` and parsed by the registered parser detected from name, MIME type or content. Invalid rows reject the whole file (`onInvalid: 'reject'`). With `parseFile` the type check is skipped; rows still pass `sanitizeGridImport`.
- Rejection codes: `folder`, `multiple`, `type`, `size`, `empty`, `parse`, `invalid`, `rejected` (`onRejected`).
- Labels: `fileDrop.*` keys in `gridEnglishCatalog`; pass a translated catalog in `messages`.

## Policies and edge cases

- Several files at once: rejected with a reason by default; `onMultiple: 'first'` loads the first accepted file.
- Folders (detected through `webkitGetAsEntry`): rejected with a reason.
- Huge files: `maxSize` guard before reading. Streaming import is a separate feature (GRID-A20-F25); the whole file is read into memory here.
- Non-empty grid: the zone is hidden; an overlay shows only while a file is dragged over it (`overlay: false` disables it). Results still appear in a small status strip.

## Accessibility

The Browse button is a real `<button>` (keyboard reachable, activates a hidden `<input type=file>` whose `accept` follows the options). Results are announced in a `role=status` region, rejections in a `role=alert` region.

## Limitations

DOM drag events are not available on touch devices: use Browse. Folder detection needs `webkitGetAsEntry` (all major browsers). Validation columns default to the grid columns; pass `columns` for typed validation.
