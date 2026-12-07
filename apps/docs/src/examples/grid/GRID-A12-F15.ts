import {
  createFillHandle,
  createGrid,
  createRangeSelection,
  type FillAxis,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { cellOf, markRange, positionOf } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
    const doc = target.ownerDocument;
    type Line = Record<string, string> & { id: string };
    const data: string[][] = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => `v${r + 1}-${c + 1}`),
    );
    const toRows = () =>
      data.map(
        (values, id) =>
          Object.fromEntries([
            ['id', String(id)],
            ...values.map((value, c) => [`c${c}`, value]),
          ]) as Line,
      );
    const grid = createGrid<Line>({
      batching: 'sync',
      rows: toRows(),
      columns: ['Category', 'Region', 'Owner', 'Locked'].map((header, c) => ({
        id: `c${c}`,
        field: `c${c}`,
        header,
        width: 120,
      })),
      getRowId: (row) => row.id,
    });
    const handle = doc.createElement('div');
    handle.dataset.fillHandle = 'true';
    handle.setAttribute('aria-hidden', 'true');
    handle.style.cssText =
      'position:absolute;inset-inline-end:0;bottom:0;z-index:1;cursor:crosshair;background:var(--wgd-accent);width:var(--war-grid-fill-handle-size);height:var(--war-grid-fill-handle-size)';
    let range: ReturnType<typeof createRangeSelection> | undefined;
    let fill: ReturnType<typeof createFillHandle> | undefined;
    const demo = mountGridDemo<Line>(target, {
      grid,
      label: 'Fill grid',
      selection: 'none',
      editable: [],
      renderCell: (host, _row, _columnId, value) => {
        const { el, rowIndex: r, columnIndex: c } = cellOf(host);
        host.textContent = String(value);
        const preview = fill?.getPreview();
        const inPreview =
          preview &&
          r >= preview.startRow &&
          r <= preview.endRow &&
          c >= preview.startColumn &&
          c <= preview.endColumn;
        markRange(
          el,
          range?.isCellSelected(r, c) ?? false,
          inPreview ? 'preview' : 'none',
        );
        const at = fill?.getHandleCell();
        if (at?.rowIndex === r && at.columnIndex === c) el.append(handle);
      },
    });
    const scroller = demo.view.gridElement;
    scroller.style.userSelect = 'none';
    scroller.style.touchAction = 'none';
    demo.root.style.setProperty('--war-grid-fill-handle-size', '8px');
    const paint = () => demo.refresh();
    range = createRangeSelection(grid, {
      rangeSelection: { enabled: true, mode: 'cell' },
      onRangeChange: paint,
    });
    const status = demo.output('Fill result', '', 'Last fill');
    let enabled = true;
    let axis: FillAxis = 'xy';
    const build = () => {
      fill?.dispose();
      handle.remove();
      fill = createFillHandle(grid, {
        fillHandle: { enabled, axis },
        getRanges: () => range?.getSelectedRanges() ?? [],
        getValue: (r, c) => data[r]?.[c],
        setValue: (r, c, v) => {
          (data[r] as string[])[c] = String(v);
        },
        isCellEditable: (_r, c) => c !== 3,
        onFillEnd: ({ changes, skipped }) => {
          status.value = `Filled ${changes.length} cells, skipped ${skipped.length}`;
          grid.setRows(toRows());
        },
      });
      paint();
    };
    demo.toggle('fillHandle.enabled', true, (on) => {
      enabled = on;
      build();
    });
    demo.select(
      'Axis',
      [
        ['x', 'x'],
        ['y', 'y'],
        ['xy', 'xy'],
      ],
      (value) => {
        axis = value as FillAxis;
        build();
      },
      'xy',
    );
    demo.input(
      'Handle size',
      { type: 'number', min: '6', max: '20', value: '8' },
      (value) =>
        demo.root.style.setProperty(
          '--war-grid-fill-handle-size',
          `${Number(value) || 8}px`,
        ),
    );
    // Capture phase: read the clicked cell before the grid redraws it.
    scroller.addEventListener(
      'click',
      (e) => {
        if (e.target === handle) return;
        const cell = positionOf(e.target);
        if (!cell) return;
        range?.pointerDown(cell);
        range?.pointerUp();
        paint();
      },
      true,
    );
    const move = (e: PointerEvent) => {
      const el = doc.elementFromPoint(e.clientX, e.clientY);
      const cell = el && scroller.contains(el) ? positionOf(el) : undefined;
      if (cell) {
        fill?.move(cell);
        paint();
      }
    };
    const up = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      fill?.end();
      paint();
    };
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (!fill?.start()) return;
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
      doc.addEventListener('pointercancel', up);
    });
    handle.addEventListener('click', (e) => e.stopPropagation());
    range.pointerDown({ rowIndex: 0, columnIndex: 0 });
    range.pointerUp();
    build();
  },
} satisfies Example;
