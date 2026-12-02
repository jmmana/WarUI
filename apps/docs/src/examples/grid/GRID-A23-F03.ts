import { createGrid, createKeyboardNavigation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const nav = createKeyboardNavigation(grid, { wrapNavigation: false, pageSize: 10 });
root.addEventListener('keydown', (e) => nav.handleKey(e) && e.preventDefault());`;

const ROWS = 200;
const COLS = 10;

export default {
  featureId: 'GRID-A23-F03',
  title: 'Roving tabindex keyboard navigation',
  description:
    'One tab stop with arrow, Home, End, Ctrl+Home, Ctrl+End, PageUp and PageDown navigation.',
  expectedBehavior:
    'Only one cell has tabindex 0. Tab leaves the grid and Shift+Tab restores the last focused cell.',
  controls: [
    {
      name: 'wrap',
      label: 'Wrap navigation',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'pageSize',
      label: 'Page size',
      type: 'number',
      default: 10,
      min: 1,
      max: 100,
    },
    {
      name: 'scope',
      label: 'Home/End scope',
      type: 'select',
      default: 'row',
      options: [
        { value: 'row', label: 'Row' },
        { value: 'grid', label: 'Grid' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createKeyboardNavigation',
      description: 'Creates the keyboard navigation controller.',
    },
    {
      kind: 'Method',
      name: 'focusCell',
      description: 'Moves the logical focus to a cell.',
    },
    {
      kind: 'Method',
      name: 'getFocusedCell',
      description: 'Reads the logical focus.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const grid = createGrid({
      batching: 'sync',
      rows: Array.from({ length: ROWS }, (_, id) => ({ id })),
      columns: Array.from({ length: COLS }, (_, c) => ({
        id: `c${c}`,
        header: `Col ${c + 1}`,
      })),
    });
    const cells = new Map<string, HTMLElement>();
    const root = doc.createElement('div');
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Keyboard grid');
    root.setAttribute('aria-rowcount', String(ROWS + 1));
    root.setAttribute('aria-colcount', String(COLS));
    const addRow = (r: number) => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-rowindex', String(r + 2));
      for (let c = 0; c < COLS; c++) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', r < 0 ? 'columnheader' : 'gridcell');
        cell.setAttribute('aria-colindex', String(c + 1));
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.style.display = 'inline-block';
        cell.style.minWidth = '5em';
        cell.textContent = r < 0 ? `Col ${c + 1}` : `R${r + 1}C${c + 1}`;
        cells.set(`${r}:${c}`, cell);
        row.append(cell);
      }
      root.append(row);
    };
    for (let r = -1; r < ROWS; r++) addRow(r);

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Focused cell');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Key log');
    const entries: string[] = [];

    const size = Math.max(1, Math.floor(Number(values.pageSize)) || 10);
    const sync = (focus: boolean) => {
      const stop = nav.getTabStop();
      if (!stop) return;
      const key = `${stop.rowIndex}:${stop.columnIndex}`;
      for (const [k, el] of cells) el.tabIndex = k === key ? 0 : -1;
      status.textContent =
        stop.rowIndex < 0
          ? `Header, column ${stop.columnIndex + 1}`
          : `Row ${stop.rowIndex + 1}, column ${stop.columnIndex + 1}`;
      if (focus) cells.get(key)?.focus();
    };
    const nav = createKeyboardNavigation(grid, {
      pageSize: size,
      wrapNavigation: values.wrap === true,
      homeEndScope: values.scope === 'grid' ? 'grid' : 'row',
      isRtl: () => root.dir === 'rtl',
      onCellFocus: () => sync(true),
    });
    sync(false);

    root.addEventListener('focusin', (event) => {
      const el = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-row]',
      );
      if (!el) return;
      nav.focusCell(Number(el.dataset.row), Number(el.dataset.col));
      sync(false);
    });
    root.addEventListener('keydown', (event) => {
      if (nav.handleKey(event)) event.preventDefault();
      entries.unshift(event.key);
      entries.length = Math.min(entries.length, 10);
      log.replaceChildren(
        ...entries.map((text) => {
          const li = doc.createElement('li');
          li.textContent = text;
          return li;
        }),
      );
    });

    const jump = action(doc, 'Focus cell (row 50, col 3)', () =>
      nav.focusCell(49, 2),
    );
    const after = action(doc, 'After grid', () => undefined);
    target.append(jump, status, log, root, after);
  },
} satisfies Example;
