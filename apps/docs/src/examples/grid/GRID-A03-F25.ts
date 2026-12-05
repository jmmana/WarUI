import {
  createGrid,
  createRowDelta,
  createRowTransactions,
  createStatePreserver,
  type UpdateKind,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

interface Item {
  id: string;
  v: number;
}

const source = `const preserver = createStatePreserver(grid, {
  getRowId: (r) => r.id,
  getEdit: () => activeEdit,
  transactions, delta,
  onStatePreserved: (e) => showPanel(e),
  announce: (text) => liveRegion.textContent = text,
});
preserver.applyTransaction({ update: [{ id: 'r4', v: 99 }] });`;

export default {
  featureId: 'GRID-A03-F25',
  title: 'State preservation across data updates',
  description:
    'Selection, focus, scroll and an open edit survive every update type, by row id, with a diagnostic panel.',
  expectedBehavior:
    'After each update type the panel reports what was preserved. An active edit is never overwritten: a conflict is flagged and announced.',
  controls: [
    {
      name: 'kind',
      label: 'Update type',
      type: 'select',
      default: 'transaction',
      options: [
        { value: 'replacement', label: 'replacement' },
        { value: 'transaction', label: 'transaction' },
        { value: 'delta', label: 'delta' },
        { value: 'refresh', label: 'refresh' },
      ],
    },
    {
      name: 'editing',
      label: 'Editing row r4',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'getRowId',
      description: 'Identity used to follow state across updates.',
    },
    {
      kind: 'Property',
      name: 'preserveStateOnUpdate',
      description: 'Defaults to true.',
    },
    {
      kind: 'Event',
      name: 'onStatePreserved',
      description: 'Reports selection, focus, scroll and edit outcomes.',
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
    const make0 = (): Item[] =>
      Array.from({ length: 100 }, (_, i) => ({ id: `r${i}`, v: i }));
    const grid = createGrid<Item>({
      batching: 'sync',
      development: false,
      rows: make0(),
      columns: [{ id: 'v', field: 'v' }],
      getRowId: (r) => r.id,
      selection: { mode: 'multi' },
    });
    grid.selectRows(['r2', 'r6']);
    grid.setFocusedCell({ rowId: 'r3', columnId: 'v' });
    const panel = make(doc, 'p', '', 'Diagnostic panel');
    panel.setAttribute('role', 'status');
    const live = make(doc, 'p', '', 'Conflict announcement');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    const preserver = createStatePreserver(grid, {
      getRowId: (r) => r.id,
      getEdit: () =>
        values['editing'] === true ? { rowId: 'r4', columnId: 'v' } : undefined,
      transactions: createRowTransactions(grid, { getRowId: (r) => r.id }),
      delta: createRowDelta(grid, { getRowId: (r) => r.id, deltaMode: 'deep' }),
      announce: (t) => {
        live.textContent = t;
      },
      onStatePreserved: (e) => {
        panel.textContent = [
          `Update: ${e.kind}`,
          `selection kept ${e.selection.kept}`,
          `focus ${e.focus.status} ${e.focus.cell?.rowId ?? '-'}`,
          `scroll ${e.scroll.status}`,
          `edit ${e.edit.status}`,
        ].join('; ');
      },
    });
    const apply = () => {
      const kind = String(values['kind']) as UpdateKind;
      if (kind === 'replacement')
        preserver.replaceRows(
          make0().map((r) => (r.id === 'r4' ? { ...r, v: 400 } : r)),
        );
      else if (kind === 'transaction')
        preserver.applyTransaction({ update: [{ id: 'r4', v: 400 }] });
      else if (kind === 'delta')
        preserver.applySnapshot(
          make0().map((r) => (r.id === 'r4' ? { ...r, v: 400 } : r)),
        );
      else preserver.refresh(() => undefined);
    };
    target.append(btn(doc, 'Apply an update', apply), panel, live);
  },
} satisfies Example;
