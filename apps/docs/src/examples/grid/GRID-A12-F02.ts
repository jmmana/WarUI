import {
  createGrid,
  createKeyboardRangeSelection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { cellOf, markRange } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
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
        header: String.fromCharCode(65 + c),
        width: 90,
      })),
      getRowId: (row) => row.id,
    });
    let range: ReturnType<typeof createKeyboardRangeSelection> | undefined;
    const demo = mountGridDemo<Cell>(target, {
      grid,
      label: 'Spreadsheet',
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
      onActiveCellChange: (cell) => {
        if (!range || !cell || cell.rowIndex < 0) return;
        const anchor = range.getActiveCell();
        if (
          anchor?.rowIndex === cell.rowIndex &&
          anchor.columnIndex === cell.colIndex
        )
          return;
        range.setActiveCell({
          rowIndex: cell.rowIndex,
          columnIndex: cell.colIndex,
        });
        demo.refresh();
      },
    });
    let keyboard = true;
    let platform: 'mac' | 'other' = 'other';
    let sheet = true;
    const modifier = demo.stat('Modifier');
    const status = demo.output('Range announcement', '', 'Announcements');
    const shortcuts = demo.box('Shortcut cheat sheet');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Keyboard shortcuts');
    shortcuts.append(list);
    const build = () => {
      range?.dispose();
      range = createKeyboardRangeSelection(grid, {
        rangeSelection: { keyboard },
        platform,
        pageSize: 5,
        announceDelayMs: 100,
        onRangeChange: () => demo.refresh(),
        onAnnounce: (text) => {
          status.value = text;
        },
      });
      range.setActiveCell({ rowIndex: 1, columnIndex: 1 });
      const label = range.getModifierLabel();
      modifier.set(label);
      list.replaceChildren(
        ...range.getShortcuts().map((shortcut) => {
          const item = doc.createElement('li');
          const keys = shortcut.keys
            .map((k) => k.replace('Mod', label))
            .join(' or ');
          item.textContent = `${keys}: ${shortcut.description}`;
          return item;
        }),
      );
      shortcuts.hidden = !sheet;
      demo.refresh();
    };
    demo.toggle('Enable keyboard range selection', true, (on) => {
      keyboard = on;
      build();
    });
    demo.select(
      'Platform modifier',
      [
        ['other', 'Ctrl'],
        ['mac', 'Cmd'],
      ],
      (value) => {
        platform = value === 'mac' ? 'mac' : 'other';
        build();
      },
    );
    demo.toggle('Show shortcut cheat sheet', true, (on) => {
      sheet = on;
      shortcuts.hidden = !on;
    });
    // Capture phase: the range controller takes its shortcuts before the grid navigates.
    demo.view.gridElement.addEventListener(
      'keydown',
      (event) => {
        if (!range?.handleKey(event)) return;
        event.preventDefault();
        event.stopPropagation();
        demo.refresh();
      },
      true,
    );
    build();
  },
} satisfies Example;
