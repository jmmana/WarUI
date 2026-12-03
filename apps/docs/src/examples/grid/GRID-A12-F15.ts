import {
  createFillHandle,
  createGrid,
  createRangeSelection,
  type FillAxis,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const ROWS = 30;
const COLS = 4;

const source = `const range = createRangeSelection(grid, { rangeSelection: { enabled: true } });
const fill = createFillHandle(grid, {
  fillHandle: { enabled: true, axis: 'y' },
  getRanges: () => range.getSelectedRanges(),
  setValue: (r, c, v) => (data[r][c] = v),
  isCellEditable: (r, c) => c !== 3,
  onFillEnd: ({ changes }) => announce(changes.length),
});
handle.addEventListener('pointerdown', () => fill.start());
document.addEventListener('pointermove', () => fill.move(cellUnderPointer));
document.addEventListener('pointerup', () => fill.end());`;

export default {
  featureId: 'GRID-A12-F15',
  title: 'Fill handle: copy fill',
  description:
    'Drag the square handle at the corner of the selected cell to copy its value into neighbouring cells.',
  expectedBehavior:
    'Dragging the handle shows a dashed preview outline. Releasing copies the value into the extended cells. Only the configured axis is allowed and the read-only Locked column is skipped.',
  controls: [
    {
      name: 'enabled',
      label: 'fillHandle.enabled',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'axis',
      label: 'Axis',
      type: 'select',
      default: 'xy',
      options: [
        { label: 'x', value: 'x' },
        { label: 'y', value: 'y' },
        { label: 'xy', value: 'xy' },
      ],
    },
    {
      name: 'size',
      label: 'Handle size',
      type: 'number',
      min: 6,
      max: 20,
      default: 8,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'fillHandle.enabled',
      description: 'Shows the fill handle. Defaults to false.',
    },
    {
      kind: 'Option',
      name: 'fillHandle.axis',
      description: 'x, y or xy (dominant direction).',
    },
    {
      kind: 'Event',
      name: 'fill:start',
      description: 'onFillStart, fired when a drag begins.',
    },
    {
      kind: 'Event',
      name: 'fill:end',
      description: 'onFillEnd, with changes and skipped cells.',
    },
    {
      kind: 'CSS',
      name: '--war-grid-fill-handle-size',
      description: 'Size of the handle square.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const data: string[][] = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => `v${r + 1}-${c + 1}`),
    );
    const grid = createGrid<{ id: number }>({
      batching: 'sync',
      rows: data.map((_, id) => ({ id })),
      columns: Array.from({ length: COLS }, (_, c) => ({ id: `c${c}` })),
      getRowId: (row) => row.id,
    });
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Fill result');
    const wrap = doc.createElement('div');
    wrap.style.setProperty(
      '--war-grid-fill-handle-size',
      `${Number(values.size) || 8}px`,
    );
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'Fill grid');
    table.style.cssText = 'user-select:none;touch-action:none';
    wrap.append(table);
    const cells: HTMLElement[][] = [];
    const handle = doc.createElement('div');
    handle.dataset.fillHandle = 'true';
    handle.setAttribute('aria-hidden', 'true');
    handle.style.cssText =
      'position:absolute;right:-1px;bottom:-1px;z-index:1;cursor:crosshair;background:#2563eb;width:var(--war-grid-fill-handle-size);height:var(--war-grid-fill-handle-size)';

    const range = createRangeSelection(grid, {
      rangeSelection: { enabled: true, mode: 'cell' },
      onRangeChange: () => paint(),
    });
    const fill = createFillHandle(grid, {
      fillHandle: {
        enabled: values.enabled !== false,
        axis: (values.axis as FillAxis) || 'xy',
      },
      getRanges: () => range.getSelectedRanges(),
      getValue: (r, c) => data[r]?.[c],
      setValue: (r, c, v) => {
        (data[r] as string[])[c] = String(v);
      },
      isCellEditable: (_r, c) => c !== 3,
      onFillEnd: ({ changes, skipped }) => {
        status.value = `Filled ${changes.length} cells, skipped ${skipped.length}`;
        paint();
      },
    });

    function paint(): void {
      const preview = fill.getPreview();
      const at = fill.getHandleCell();
      cells.forEach((line, r) =>
        line.forEach((el, c) => {
          el.textContent = data[r]?.[c] ?? '';
          const selected = range.isCellSelected(r, c);
          el.setAttribute('aria-selected', String(selected));
          el.style.background = selected ? 'rgba(59,130,246,.25)' : '';
          const inPreview =
            preview &&
            r >= preview.startRow &&
            r <= preview.endRow &&
            c >= preview.startColumn &&
            c <= preview.endColumn;
          el.style.outline = inPreview ? '2px dashed #2563eb' : '';
          if (at && at.rowIndex === r && at.columnIndex === c)
            el.append(handle);
        }),
      );
      if (!at) handle.remove();
    }

    const heads = ['Category', 'Region', 'Owner', 'Locked'];
    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    header.style.cssText = 'display:flex';
    heads.forEach((h) => {
      const el = doc.createElement('div');
      el.setAttribute('role', 'columnheader');
      el.style.cssText = 'width:100px;padding:4px 6px;font-weight:600';
      el.textContent = h;
      header.append(el);
    });
    table.append(header);
    for (let r = 0; r < ROWS; r++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText = 'display:flex';
      const line: HTMLElement[] = [];
      for (let c = 0; c < COLS; c++) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.style.cssText =
          'position:relative;width:100px;height:28px;box-sizing:border-box;padding:4px 6px;border:1px solid #8883';
        cell.addEventListener('click', () => {
          range.pointerDown({ rowIndex: r, columnIndex: c });
          range.pointerUp();
        });
        row.append(cell);
        line.push(cell);
      }
      table.append(row);
      cells.push(line);
    }

    const cellAt = (x: number, y: number) => {
      const el = doc
        .elementFromPoint(x, y)
        ?.closest<HTMLElement>('[role=gridcell]');
      return el && table.contains(el)
        ? {
            rowIndex: Number(el.dataset.row),
            columnIndex: Number(el.dataset.col),
          }
        : undefined;
    };
    const move = (e: PointerEvent) => {
      const cell = cellAt(e.clientX, e.clientY);
      if (cell) {
        fill.move(cell);
        paint();
      }
    };
    const up = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      if (!fill.end()) paint();
    };
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (!fill.start()) return;
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
      doc.addEventListener('pointercancel', up);
    });
    handle.addEventListener('click', (e) => e.stopPropagation());

    target.append(wrap, status);
    range.pointerDown({ rowIndex: 0, columnIndex: 0 });
    range.pointerUp();
    paint();
  },
} satisfies Example;
