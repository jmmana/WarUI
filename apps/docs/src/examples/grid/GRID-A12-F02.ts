import {
  createGrid,
  createKeyboardRangeSelection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const ROWS = 14;
const COLS = 6;

const source = `const range = createKeyboardRangeSelection(grid, {
  rangeSelection: { keyboard: true },
  keymap: { extendSelection: { jumpDown: ['Shift+Mod+J'] } },
  onAnnounce: (text) => (status.textContent = text),
});
range.setActiveCell({ rowIndex: 1, columnIndex: 1 });
gridElement.addEventListener('keydown', (event) => {
  if (range.handleKey(event)) event.preventDefault();
});`;

export default {
  featureId: 'GRID-A12-F02',
  title: 'Keyboard range selection',
  description:
    'Extend a selection from the anchor cell with Shift plus arrow keys, jump to the data edge and select all.',
  expectedBehavior:
    'Shift+Arrow grows or shrinks the range by one cell. Shift+Ctrl+Arrow extends to the last non-empty cell before a gap. Shift+PageDown extends by one viewport height. Escape collapses to the active cell.',
  controls: [
    {
      name: 'keyboard',
      label: 'Enable keyboard range selection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'platform',
      label: 'Platform modifier',
      type: 'select',
      default: 'other',
      options: [
        { value: 'other', label: 'Ctrl' },
        { value: 'mac', label: 'Cmd' },
      ],
    },
    {
      name: 'cheatsheet',
      label: 'Show shortcut cheat sheet',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'rangeSelection.keyboard',
      description: 'Turns keyboard range selection on. Defaults to true.',
    },
    {
      kind: 'Option',
      name: 'keymap.extendSelection',
      description: 'Remaps shortcuts per action.',
    },
    {
      kind: 'Event',
      name: 'selection:rangeChange',
      description: 'Fires when the range changes.',
    },
    {
      kind: 'Method',
      name: 'getActiveCell',
      description: 'Returns the fixed anchor cell.',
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
    type Cell = Record<string, number | null> & { id: number };
    const rows: Cell[] = Array.from({ length: ROWS }, (_, r) => {
      const row: Cell = { id: r };
      for (let c = 0; c < COLS; c++)
        row[`c${c}`] = c === 1 && r === 5 ? null : (r + 1) * (c + 1);
      return row;
    });
    const grid = createGrid<Cell>({
      batching: 'sync',
      rows,
      columns: Array.from({ length: COLS }, (_, c) => ({
        id: `c${c}`,
        field: `c${c}`,
      })),
      getRowId: (row) => row.id,
    });
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Range announcement');
    const root = doc.createElement('div');
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Spreadsheet');
    root.setAttribute('aria-multiselectable', 'true');
    root.tabIndex = 0;
    const cells: HTMLElement[][] = [];
    const paint = () => {
      const active = range.getActiveCell();
      cells.forEach((line, r) =>
        line.forEach((el, c) => {
          const on = range.isCellSelected(r, c);
          el.setAttribute('aria-selected', String(on));
          el.style.background = on ? 'rgba(59,130,246,.25)' : '';
          el.style.outline =
            active && active.rowIndex === r && active.columnIndex === c
              ? '2px solid #2563eb'
              : '';
        }),
      );
    };
    const range = createKeyboardRangeSelection(grid, {
      rangeSelection: { keyboard: values.keyboard === true },
      platform: values.platform === 'mac' ? 'mac' : 'other',
      pageSize: 5,
      announceDelayMs: 100,
      onRangeChange: paint,
      onAnnounce: (text) => {
        status.value = text;
      },
    });
    for (let r = 0; r < ROWS; r++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.display = 'flex';
      const line: HTMLElement[] = [];
      for (let c = 0; c < COLS; c++) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        const value = rows[r]?.[`c${c}`];
        cell.textContent = value === null ? '' : String(value);
        cell.style.cssText =
          'width:70px;height:26px;box-sizing:border-box;padding:3px 6px;border:1px solid #8883';
        row.append(cell);
        line.push(cell);
      }
      root.append(row);
      cells.push(line);
    }
    root.addEventListener('keydown', (event) => {
      if (range.handleKey(event)) event.preventDefault();
    });
    range.setActiveCell({ rowIndex: 1, columnIndex: 1 });
    const modifier = doc.createElement('p');
    modifier.textContent = `Modifier: ${range.getModifierLabel()}`;
    target.append(modifier, root, status);
    if (values.cheatsheet) {
      const list = doc.createElement('ul');
      list.setAttribute('aria-label', 'Keyboard shortcuts');
      for (const shortcut of range.getShortcuts()) {
        const item = doc.createElement('li');
        const keys = shortcut.keys
          .map((k) => k.replace('Mod', range.getModifierLabel()))
          .join(' or ');
        item.textContent = `${keys}: ${shortcut.description}`;
        list.append(item);
      }
      target.append(list);
    }
  },
} satisfies Example;
