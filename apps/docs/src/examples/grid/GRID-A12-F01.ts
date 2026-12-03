import {
  autoScrollDelta,
  createGrid,
  createRangeSelection,
  type RangeSelectionMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    type Sale = Record<string, number> & { id: number };
    const rows: Sale[] = Array.from({ length: ROWS }, (_, r) => {
      const row: Sale = { id: r };
      for (let c = 0; c < COLS; c++) row[`c${c}`] = (r + 1) * (c + 1);
      return row;
    });
    const grid = createGrid<Sale>({
      batching: 'sync',
      rows,
      columns: Array.from({ length: COLS }, (_, c) => ({ id: `c${c}` })),
      getRowId: (row) => row.id,
    });
    const cells: HTMLElement[][] = [];

    const check = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const wrap = doc.createElement('label');
      wrap.append(input, ` ${label}`);
      return { input, wrap };
    };
    const enable = check('Enable range selection', true);
    const auto = check('Auto-scroll while dragging', true);
    const modeSelect = doc.createElement('select');
    modeSelect.add(new Option('range', 'range'));
    modeSelect.add(new Option('cell', 'cell'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Mode ', modeSelect);
    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Range readout');
    const endCount = doc.createElement('output');
    endCount.setAttribute('role', 'status');
    endCount.setAttribute('aria-label', 'Range end events');
    let ends = 0;

    const scroller = doc.createElement('div');
    scroller.style.cssText =
      'height:260px;overflow:auto;border:1px solid #8886;user-select:none;touch-action:none';
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'Sales');
    table.setAttribute('aria-multiselectable', 'true');
    table.setAttribute('aria-rowcount', String(ROWS));
    table.setAttribute('aria-colcount', String(COLS));
    table.style.width = `${COLS * 90}px`;
    scroller.append(table);

    const paint = () => {
      const active = range.getActiveCell();
      cells.forEach((line, r) =>
        line.forEach((el, c) => {
          const on = range.isCellSelected(r, c);
          el.setAttribute('aria-selected', String(on));
          el.style.background = on
            ? 'var(--war-grid-range-bg, rgba(59,130,246,.25))'
            : '';
          el.style.outline =
            active && active.rowIndex === r && active.columnIndex === c
              ? '2px solid var(--war-grid-range-border, #2563eb)'
              : '';
        }),
      );
      readout.value = JSON.stringify(range.getSelectedRanges());
    };
    const range = createRangeSelection(grid, {
      rangeSelection: { enabled: true, mode: 'range' },
      onRangeChange: paint,
      onRangeChangeEnd: () => {
        ends++;
        endCount.value = `rangeChangeEnd fired ${ends} time${ends === 1 ? '' : 's'}`;
        paint();
      },
    });

    for (let r = 0; r < ROWS; r++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-rowindex', String(r + 1));
      row.style.cssText = 'display:flex;height:28px';
      const line: HTMLElement[] = [];
      for (let c = 0; c < COLS; c++) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', String(c + 1));
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.textContent = `${r + 1}-${c + 1}`;
        cell.style.cssText =
          'width:90px;flex:none;box-sizing:border-box;padding:4px 6px;border:1px solid #8883';
        row.append(cell);
        line.push(cell);
      }
      table.append(row);
      cells.push(line);
    }

    const cellAt = (x: number, y: number) => {
      const el = doc.elementFromPoint(x, y)?.closest<HTMLElement>('[role=gridcell]');
      if (!el || !table.contains(el)) return undefined;
      return {
        rowIndex: Number(el.dataset.row),
        columnIndex: Number(el.dataset.col),
      };
    };
    let pointer = { x: 0, y: 0 };
    let timer: ReturnType<typeof setInterval> | undefined;
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      const cell = cellAt(e.clientX, e.clientY);
      if (cell) range.pointerMove(cell);
    };
    const up = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      globalThis.removeEventListener('blur', up);
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
      range.pointerUp();
    };
    scroller.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !range.isEnabled()) return;
      const cell = cellAt(e.clientX, e.clientY);
      if (!cell) return;
      pointer = { x: e.clientX, y: e.clientY };
      range.pointerDown(cell);
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
      doc.addEventListener('pointercancel', up);
      globalThis.addEventListener('blur', up);
      timer = setInterval(() => {
        if (!auto.input.checked) return;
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
        if (under) range.pointerMove(under);
      }, 16);
    });
    enable.input.addEventListener('change', () => {
      range.setEnabled(enable.input.checked);
      paint();
    });
    modeSelect.addEventListener('change', () =>
      range.setMode(modeSelect.value as RangeSelectionMode),
    );
    target.append(
      enable.wrap,
      modeLabel,
      auto.wrap,
      readout,
      endCount,
      scroller,
    );
    paint();
  },
} satisfies Example;
