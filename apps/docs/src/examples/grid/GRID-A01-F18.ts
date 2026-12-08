import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const api = createPeopleGrid(500, {
      history: {
        limit: Number(values.limit ?? 10),
        includeQuery: Boolean(values.includeQuery),
      },
    });
    type Change = {
      rowId: string;
      columnId: 'age';
      from: number;
      to: number;
    };
    const ageOf = (rowId: string) => api.getRowNode(rowId)?.data.age ?? 0;
    const setAges = (ages: ReadonlyMap<string, number>) =>
      api.setRows(
        api
          .getState()
          .rows.map((row) =>
            ages.has(String(row.id))
              ? { ...row, age: ages.get(String(row.id)) ?? row.age }
              : row,
          ),
      );
    const setAge = (rowId: string, age: number) =>
      setAges(new Map([[rowId, age]]));
    api.registerHistoryHandler<Change>('cell.set', {
      undo: ({ rowId, from }) => setAge(rowId, from),
      redo: ({ rowId, to }) => setAge(rowId, to),
    });
    const demo = mountGridDemo(target, {
      grid: api,
      onEdit(edit) {
        // Edits made in the grid are recorded like the buttons below.
        if (edit.columnId !== 'age') return;
        api.recordHistory<Change>('cell.set', {
          rowId: edit.rowId,
          columnId: 'age',
          from: Number(edit.oldValue),
          to: Number(edit.newValue),
        });
      },
    });
    const view = demo.code('Ages of rows 1 to 5');
    const live = demo.output('History announcement', '', 'History');
    live.setAttribute('aria-live', 'polite');
    const stack = doc.createElement('ol');
    stack.setAttribute('aria-label', 'History stack');
    demo.box('History').append(stack);
    let size = 0;
    const render = () => {
      const direction = api.getState().query.sort[0]?.direction ?? 'none';
      const ages = [0, 1, 2, 3, 4].map((id) => ageOf(String(id)));
      view.textContent = `${ages.join('  ')}  sort: ${direction}`;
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
      if (change.announcement) live.value = change.announcement;
      render();
    });
    api.subscribe((state) => state.rows, render);
    api.on('sortChanged', render);
    const edit = (rowId: string, to: number) => {
      api.recordHistory<Change>('cell.set', {
        rowId,
        columnId: 'age',
        from: ageOf(rowId),
        to,
      });
      setAge(rowId, to);
    };
    demo.root.addEventListener('keydown', (event) => {
      if (api.handleHistoryKeydown(event)) event.preventDefault();
    });
    demo.button('Edit cell 1', () => {
      edit('0', ageOf('0') + 1);
      render();
    });
    demo.button('Bulk fill column', () => {
      const fill = new Map<string, number>();
      api.batch(() => {
        for (let id = 0; id < 5; id++) {
          const rowId = String(id);
          api.recordHistory<Change>('cell.set', {
            rowId,
            columnId: 'age',
            from: ageOf(rowId),
            to: 7,
          });
          fill.set(rowId, 7);
        }
      });
      setAges(fill);
      render();
    });
    demo.button('Toggle sort', () => {
      const direction = api.getState().query.sort[0]?.direction;
      api.setSort([
        { columnId: 'age', direction: direction === 'asc' ? 'desc' : 'asc' },
      ]);
    });
    demo.button('Undo', () => {
      if (api.canUndo()) api.undo();
      render();
    });
    demo.button('Redo', () => {
      if (api.canRedo()) api.redo();
      render();
    });
    render();
  },
} satisfies Example;
