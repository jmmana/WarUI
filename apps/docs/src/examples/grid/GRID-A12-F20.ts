import {
  createMultiRangeSelection,
  createRangeDelete,
  type RangeDeleteValidation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Forecast {
  id: number;
  region: string;
  product: string;
  q1: number | null;
  q2: number | null;
  q3: number | null;
  notes: string;
  owner: string | null;
}

const regions = ['North', 'South', 'East', 'West'];
const products = ['Alpha', 'Beta', 'Gamma'];
const rows: Forecast[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  region: regions[i % regions.length] as string,
  product: products[i % products.length] as string,
  q1: 111 + i * 10,
  q2: 200 + i * 7,
  q3: 300 + i * 5,
  notes: `Note ${i + 1}`,
  owner: `Owner ${i + 1}`,
}));

const source = `const rd = createRangeDelete(grid, {
  selection: createMultiRangeSelection(grid),
  columns: [{ id: 'owner', required: true }, { id: 'notes', emptyValue: '' }],
  rangeDelete: { validation: 'skip-required', confirmThreshold: 4 },
  setValues: (changes) => applyToRows(changes),
  onBeforeClear: (event) => confirmOrCancel(event),
});
cell.addEventListener('keydown', (e) => rd.handleKeydown(e));`;

export default {
  featureId: 'GRID-A12-F20',
  title: 'Range deletion',
  description:
    'Delete or Backspace clears the editable cells of the selected ranges to each column empty value.',
  expectedBehavior:
    'Pressing Delete clears the editable cells, leaves read-only and computed cells untouched and reports any skips. A confirm dialog appears when the clear exceeds the threshold.',
  controls: [
    {
      name: 'validation',
      label: 'Validation',
      type: 'select',
      default: 'skip-required',
      options: [
        { value: 'skip-required', label: 'skip-required' },
        { value: 'block-all', label: 'block-all' },
        { value: 'allow', label: 'allow' },
      ],
    },
    {
      name: 'confirm',
      label: 'Confirm large clears',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'threshold',
      label: 'N threshold',
      type: 'number',
      default: 4,
      min: 1,
      max: 100,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'clearRange()',
      description: 'Clears the selected ranges in one batch and one undo step.',
    },
    {
      kind: 'Property',
      name: 'column.emptyValue',
      description: 'Value a cleared cell receives. Defaults to null.',
    },
    {
      kind: 'Property',
      name: 'rangeDelete.validation',
      description: 'skip-required, block-all or allow.',
    },
    {
      kind: 'Event',
      name: 'range:beforeClear',
      description: 'Can cancel the clear.',
    },
    {
      kind: 'Event',
      name: 'range:clear',
      description: 'Fires once after the cells are cleared.',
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
    const demo = mountGridDemo<Forecast>(target, {
      data: rows,
      columns: [
        { id: 'region', field: 'region', header: 'Region', width: 100 },
        { id: 'product', field: 'product', header: 'Product', width: 100 },
        { id: 'q1', field: 'q1', header: 'Q1', width: 90 },
        { id: 'q2', field: 'q2', header: 'Q2', width: 90 },
        { id: 'q3', field: 'q3', header: 'Q3', width: 90 },
        { id: 'notes', field: 'notes', header: 'Notes', width: 120 },
        { id: 'owner', field: 'owner', header: 'Owner (required)', width: 140 },
        {
          id: 'total',
          header: 'Total',
          width: 90,
          valueGetter: (r) => (r.q1 ?? 0) + (r.q2 ?? 0) + (r.q3 ?? 0),
        },
      ],
      label: 'Forecast',
      selection: 'none',
      editable: ['q1', 'q2', 'q3', 'notes', 'owner'],
      height: 360,
      gridOptions: { getRowId: (row) => String(row.id) },
    });
    const grid = demo.grid;
    const gridRoot = demo.root.querySelector<HTMLElement>('[role=grid]');
    const result = demo.output(
      'Clear result',
      'Select cells and press Delete',
      'Range deletion',
    );

    const at = (event: Event) => {
      const cell = (event.target as Element | null)?.closest?.(
        '[role=gridcell]',
      );
      const row = cell?.closest('[role=row]');
      if (!cell || !row) return undefined;
      const rowIndex = Number(row.getAttribute('aria-rowindex')) - 2;
      const col = cell.getAttribute('aria-colindex');
      const columnIndex = col
        ? Number(col) - 1
        : [...row.querySelectorAll('[role=gridcell]')].indexOf(cell);
      return Number.isInteger(rowIndex) && rowIndex >= 0 && columnIndex >= 0
        ? { rowIndex, columnIndex }
        : undefined;
    };
    const paint = () => {
      if (!gridRoot) return;
      for (const cell of gridRoot.querySelectorAll<HTMLElement>(
        '[role=gridcell]',
      )) {
        const p = at({ target: cell } as unknown as Event);
        const on = !!p && selection.isCellSelected(p.rowIndex, p.columnIndex);
        cell.style.backgroundColor = on
          ? 'color-mix(in srgb, var(--war-color-primary, #3b82f6) 28%, transparent)'
          : '';
        if (on) cell.setAttribute('aria-selected', 'true');
        else cell.removeAttribute('aria-selected');
      }
    };
    const selection = createMultiRangeSelection(grid, {
      platform: 'other',
      onRangeChange: paint,
      onRangeChangeEnd: paint,
    });

    const rd = createRangeDelete(grid, {
      selection,
      columns: [
        { id: 'region', editable: false },
        { id: 'product', editable: false },
        { id: 'total', computed: true },
        { id: 'notes', emptyValue: '' },
        { id: 'owner', required: true },
      ],
      rangeDelete: {
        validation: values.validation as RangeDeleteValidation,
        ...(values.confirm === true && {
          confirmThreshold: Math.max(1, Number(values.threshold) || 4),
        }),
      },
      setValues(changes) {
        const visible = grid.getVisibleRows();
        const next = new Map<Forecast, Forecast>();
        for (const c of changes) {
          const row = visible[c.rowIndex] as Forecast;
          next.set(row, { ...(next.get(row) ?? row), [c.columnId]: c.value });
        }
        grid.setRows(grid.getState().rows.map((r) => next.get(r) ?? r));
        grid.flush();
      },
      isEditing: () => {
        const active = doc.activeElement;
        return (
          !!gridRoot &&
          !!active &&
          gridRoot.contains(active) &&
          active.matches('input, textarea, [contenteditable="true"]')
        );
      },
      onAnnounce: (text) => {
        result.value = text;
      },
    });

    // Confirmation dialog: alertdialog with focus trapped between its buttons.
    const dialog = doc.createElement('div');
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'a12f20-title');
    dialog.setAttribute('aria-describedby', 'a12f20-text');
    dialog.hidden = true;
    dialog.style.cssText =
      'border:1px solid var(--war-color-border, #888);border-radius:8px;padding:12px;margin:8px 0;background:var(--war-color-surface, #fff);color:var(--war-color-on-surface, #111)';
    const title = doc.createElement('strong');
    title.id = 'a12f20-title';
    title.textContent = 'Clear cells?';
    const text = doc.createElement('p');
    text.id = 'a12f20-text';
    const cancel = doc.createElement('button');
    cancel.type = 'button';
    cancel.className = 'wgd-btn';
    cancel.textContent = 'Cancel';
    const confirm = doc.createElement('button');
    confirm.type = 'button';
    confirm.className = 'wgd-btn primary';
    confirm.textContent = 'Clear cells';
    dialog.append(title, text, cancel, ' ', confirm);
    demo.toolbar.after(dialog);
    let returnFocus: HTMLElement | null = null;
    const close = () => {
      dialog.hidden = true;
      returnFocus?.focus?.();
    };
    const open = (count: number) => {
      returnFocus = doc.activeElement as HTMLElement | null;
      text.textContent = `This clears ${count} cells. You can undo it with the grid history.`;
      dialog.hidden = false;
      cancel.focus();
    };
    cancel.addEventListener('click', () => {
      close();
      result.value = 'Clear cancelled.';
    });
    confirm.addEventListener('click', () => {
      close();
      rd.clearRange({ confirmed: true });
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        result.value = 'Clear cancelled.';
      } else if (event.key === 'Tab') {
        event.preventDefault();
        (doc.activeElement === cancel ? confirm : cancel).focus();
      }
    });

    const run = () => {
      const res = rd.clearRange();
      if (res.status === 'needs-confirmation') {
        const n = Number(/\d+/.exec(res.message)?.[0] ?? 0);
        open(n);
      }
    };
    demo.button('Clear selected range', run);
    demo.button('Clear selection', () => {
      selection.clearRangeSelection();
      paint();
    });

    demo.root.addEventListener(
      'keydown',
      (event) => {
        if (!dialog.hidden && dialog.contains(event.target as Node)) return;
        const res = rd.handleKeydown(event);
        if (!res) return;
        event.preventDefault();
        event.stopPropagation();
        if (res.status === 'needs-confirmation') {
          open(Number(/\d+/.exec(res.message)?.[0] ?? 0));
        }
      },
      true,
    );

    if (gridRoot) {
      gridRoot.style.userSelect = 'none';
      gridRoot.addEventListener(
        'pointerdown',
        (event) => {
          if (event.button !== 0) return;
          const p = at(event);
          if (p)
            selection.pointerDown(p, {
              ctrlKey: event.ctrlKey || event.metaKey,
            });
        },
        true,
      );
      gridRoot.addEventListener('pointermove', (event) => {
        if (!selection.isDragging()) return;
        const p = at(event);
        if (p) selection.pointerMove(p);
      });
      doc.addEventListener('pointerup', () => selection.pointerUp());
      new MutationObserver(paint).observe(gridRoot, {
        childList: true,
        subtree: true,
      });
    }
  },
} satisfies Example;
