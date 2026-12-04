import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ columns, rows, history: { limit: 20 } });
api.registerHistoryHandler('cell.set', { undo: ({ id, from }) => set(id, from), redo: ({ id, to }) => set(id, to) });
api.batch(() => cells.forEach((id) => edit(id)));  // one entry
api.undo();  // reverts all cells together
api.handleHistoryKeydown(event); // Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z`;

export default {
  featureId: 'GRID-A01-F18',
  title: 'History engine boundary (undo/redo)',
  description:
    'A bounded undo stack of batch-grouped commands whose inverses engines register.',
  expectedBehavior:
    'Each edit or bulk fill appears as one stack entry. Undo and redo restore exact prior values. Exceeding the limit drops the oldest entry.',
  controls: [
    {
      name: 'limit',
      label: 'History limit',
      type: 'number',
      default: 10,
      min: 0,
      max: 50,
    },
    {
      name: 'includeQuery',
      label: 'Include sort in history',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'GridOptions.history',
      description: 'Creates the history engine.',
    },
    {
      kind: 'Method',
      name: 'registerHistoryHandler',
      description: 'Registers the inverse for a command type.',
    },
    { kind: 'Method', name: 'undo', description: 'Reverts the latest entry.' },
    {
      kind: 'Method',
      name: 'redo',
      description: 'Reapplies the latest undone entry.',
    },
    {
      kind: 'Method',
      name: 'historyCheckpoint',
      description: 'Closes the current entry.',
    },
    {
      kind: 'Event',
      name: 'history:changed',
      description: 'Fires with canUndo, canRedo and an announcement.',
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
    const api = createGrid<{ id: string; v: number }>({
      batching: 'sync',
      rows: [1, 2, 3, 4, 5].map((n) => ({ id: String(n), v: n })),
      columns: [{ id: 'v', field: 'v', sortable: true }],
      getRowId: (row) => row.id,
      history: {
        limit: Number(values.limit ?? 10),
        includeQuery: Boolean(values.includeQuery),
      },
    });
    const cells = [1, 2, 3, 4, 5].map(() => 0);
    api.registerHistoryHandler<{ index: number; from: number; to: number }>(
      'cell.set',
      {
        undo: ({ index, from }) => void (cells[index] = from),
        redo: ({ index, to }) => void (cells[index] = to),
      },
    );
    const view = doc.createElement('pre');
    const stack = doc.createElement('ol');
    stack.setAttribute('aria-label', 'History stack');
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    let size = 0;
    const render = () => {
      const direction = api.getState().query.sort[0]?.direction ?? 'none';
      view.textContent = `${cells.join('  ')}  sort: ${direction}`;
      stack.replaceChildren(
        ...Array.from({ length: size }, () => {
          const li = doc.createElement('li');
          li.textContent = 'entry';
          return li;
        }),
      );
    };
    api.on('history:changed', (change) => {
      size = change.size;
      if (change.announcement) live.textContent = change.announcement;
      render();
    });
    api.on('sortChanged', render);
    const edit = (index: number, to: number) => {
      const from = cells[index] ?? 0;
      cells[index] = to;
      api.recordHistory('cell.set', { index, from, to });
    };
    target.addEventListener('keydown', (event) => {
      if (api.handleHistoryKeydown(event)) event.preventDefault();
    });
    target.append(
      action(doc, 'Edit cell 1', () => edit(0, (cells[0] ?? 0) + 1)),
      action(doc, 'Bulk fill column', () =>
        api.batch(() => cells.forEach((_, i) => edit(i, 7))),
      ),
      action(doc, 'Toggle sort', () => {
        const direction = api.getState().query.sort[0]?.direction;
        api.setSort([
          { columnId: 'v', direction: direction === 'asc' ? 'desc' : 'asc' },
        ]);
      }),
      action(doc, 'Undo', () => {
        if (api.canUndo()) api.undo();
        render();
      }),
      action(doc, 'Redo', () => {
        if (api.canRedo()) api.redo();
        render();
      }),
      view,
      stack,
      live,
    );
    render();
  },
} satisfies Example;
