import {
  autoScrollDelta,
  createGrid,
  createRangeSelection,
  type RangeSelectionMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { cellOf, markRange, positionOf } from './_demo/cells.js';

const ROWS = 200;
const COLS = 12;

const source = `const grid = createGrid({ rows, columns });
const range = createRangeSelection(grid, {
  rangeSelection: { enabled: true, mode: 'range' },
  onRangeChange: ({ ranges }) => paint(ranges),
  onRangeChangeEnd: ({ ranges }) => announce(ranges),
});
cell.addEventListener('pointerdown', () => range.pointerDown({ rowIndex, columnIndex }));
document.addEventListener('pointermove', () => range.pointerMove(cellUnderPointer));
document.addEventListener('pointerup', () => range.pointerUp());
range.getSelectedRanges();`;

export default {
  featureId: 'GRID-A12-F01',
  title: 'Pointer range selection',
  description:
    'Press on a cell and drag to select a rectangular range, with the anchor cell marked as the active cell.',
  expectedBehavior:
    'Pressing and dragging highlights a rectangle from the anchor to the pointer. Dragging near a viewport edge auto-scrolls the grid. Releasing the pointer fires rangeChangeEnd once. Clicking a single cell selects a 1x1 range.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rangeSelection.enabled',
      description: 'Turns pointer range selection on. Defaults to false.',
    },
    {
      kind: 'Option',
      name: 'rangeSelection.mode',
      description: 'cell selects one cell, range extends while dragging.',
    },
    {
      kind: 'Event',
      name: 'selection:rangeChange',
      description: 'Fires during a drag, at most once per animation frame.',
    },
    {
      kind: 'Event',
      name: 'selection:rangeChangeEnd',
      description: 'Fires once when the pointer is released.',
    },
    {
      kind: 'Method',
      name: 'getSelectedRanges',
      description: 'Returns the normalized selected ranges.',
    },
    {
      kind: 'Method',
      name: 'clearRangeSelection',
      description: 'Clears the selection.',
    },
    {
      kind: 'CSS',
      name: '--war-grid-range-bg',
      description: 'Background of selected cells.',
    },
    {
      kind: 'CSS',
      name: '--war-grid-range-border',
      description: 'Border color of selected cells.',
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
    type Sale = Record<string, string> & { id: string };
    const rows = Array.from({ length: ROWS }, (_, r) => {
      const row: Record<string, string> = { id: String(r) };
      for (let c = 0; c < COLS; c++) row[`c${c}`] = `${r + 1}-${c + 1}`;
      return row as Sale;
    });
    const grid = createGrid<Sale>({
      batching: 'sync',
      rows,
      columns: Array.from({ length: COLS }, (_, c) => ({
        id: `c${c}`,
        field: `c${c}`,
        header: `Col ${c + 1}`,
        width: 90,
      })),
      getRowId: (row) => row.id,
    });
    let range: ReturnType<typeof createRangeSelection> | undefined;
    const demo = mountGridDemo<Sale>(target, {
      grid,
      label: 'Sales',
      height: 260,
      selection: 'none',
      editable: [],
      renderCell: (host) => {
        const { el, rowIndex, columnIndex } = cellOf(host);
        const active = range?.getActiveCell();
        markRange(
          el,
          range?.isCellSelected(rowIndex, columnIndex) ?? false,
          active?.rowIndex === rowIndex && active.columnIndex === columnIndex
            ? 'active'
            : 'none',
        );
        return false;
      },
    });
    const scroller = demo.view.gridElement;
    scroller.style.userSelect = 'none';
    scroller.style.touchAction = 'none';
    let ends = 0;
    let readout: HTMLOutputElement | undefined;
    const paint = () => {
      demo.refresh();
      if (readout)
        readout.value = JSON.stringify(range?.getSelectedRanges() ?? []);
    };
    range = createRangeSelection(grid, {
      rangeSelection: { enabled: true, mode: 'range' },
      onRangeChange: paint,
      onRangeChangeEnd: () => {
        ends++;
        endCount.value = `rangeChangeEnd fired ${ends} time${ends === 1 ? '' : 's'}`;
        paint();
      },
    });
    demo.toggle('Enable range selection', true, (on) => {
      range?.setEnabled(on);
      paint();
    });
    demo.select(
      'Mode',
      [
        ['range', 'range'],
        ['cell', 'cell'],
      ],
      (value) => range?.setMode(value as RangeSelectionMode),
    );
    const auto = demo.toggle(
      'Auto-scroll while dragging',
      true,
      () => undefined,
    );
    readout = demo.output('Range readout', '', 'Selected ranges');
    const endCount = demo.output('Range end events', '', 'Selected ranges');

    const cellAt = (x: number, y: number) => {
      const el = doc.elementFromPoint(x, y);
      return el && scroller.contains(el) ? positionOf(el) : undefined;
    };
    let pointer = { x: 0, y: 0 };
    let timer: ReturnType<typeof setInterval> | undefined;
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      const cell = cellAt(e.clientX, e.clientY);
      if (cell) range?.pointerMove(cell);
    };
    const up = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      globalThis.removeEventListener('blur', up);
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
      range?.pointerUp();
    };
    scroller.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !range?.isEnabled()) return;
      const cell = cellAt(e.clientX, e.clientY);
      if (!cell) return;
      pointer = { x: e.clientX, y: e.clientY };
      range.pointerDown(cell);
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
      doc.addEventListener('pointercancel', up);
      globalThis.addEventListener('blur', up);
      timer = setInterval(() => {
        if (!auto.checked) return;
        const box = scroller.getBoundingClientRect();
        const dx = autoScrollDelta(pointer.x, box.left, box.right);
        const dy = autoScrollDelta(pointer.y, box.top, box.bottom);
        if (!dx && !dy) return;
        scroller.scrollLeft += dx;
        scroller.scrollTop += dy;
        const under = cellAt(
          Math.min(Math.max(pointer.x, box.left + 1), box.right - 1),
          Math.min(Math.max(pointer.y, box.top + 1), box.bottom - 1),
        );
        if (under) range?.pointerMove(under);
      }, 16);
    });
    paint();
  },
} satisfies Example;
