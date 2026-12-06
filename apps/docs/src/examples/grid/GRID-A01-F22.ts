import type { GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({ rows, columns, getRowId, focusRestoreOnRefresh: true });
api.on('focus:changed', ({ previous, next }) => inspector(next));
api.setFocusedCell({ rowId: '42', columnId: 'name' });
api.getFocusedCell(); // survives sort and setRows`;

export default {
  featureId: 'GRID-A01-F22',
  title: 'Focus ownership and restoration',
  description:
    'A virtualised grid whose logical focus is keyed by row and column ID and mapped to one roving tab stop.',
  expectedBehavior:
    'Focus persists across sort and refresh. Deleting the focused row moves focus to the next row, or to the previous row at the end. Exactly one cell has tabindex=0 at any time.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getFocusedCell',
      description: 'Returns the logical FocusPosition.',
    },
    {
      kind: 'Method',
      name: 'setFocusedCell',
      description: 'Sets or clears the logical focus without moving DOM focus.',
    },
    {
      kind: 'Method',
      name: 'focusGrid',
      description: 'Ensures a focus position exists and returns it.',
    },
    {
      kind: 'Event',
      name: 'focus:changed',
      description: 'Fires with the previous and next position.',
    },
    {
      kind: 'Option',
      name: 'focusRestoreOnRefresh',
      description: 'Moves focus to a neighbouring row when its row is removed.',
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
    let data: Person[] = createPeople(10000);
    const build = (restore: boolean, sort?: ReturnType<typeof current>) => {
      const next = createPeopleGrid(10000, {
        rows: data,
        focusRestoreOnRefresh: restore,
      });
      if (sort?.length) next.setSort(sort);
      return next;
    };
    const current = (api: GridApi<Person>) => api.getState().query.sort;
    let grid = build(true);
    const demo = mountGridDemo(target, { grid, height: 340 });
    const inspector = demo.output('Focus position', 'no focus', 'Focus');
    let stop: () => void = () => undefined;
    const watch = (api: GridApi<Person>) => {
      const show = () => {
        const focus = api.getFocusedCell();
        inspector.value = focus
          ? `row ${focus.rowId}, column ${focus.columnId}`
          : 'no focus';
      };
      const off = api.on('focus:changed', show);
      show();
      return off;
    };
    stop = watch(grid);
    // The demo view keeps its own roving cell; mirror it into the core's logical focus.
    demo.view.gridElement.addEventListener('focusin', (event) => {
      const cell = (event.target as Element).closest<HTMLElement>('[data-col]');
      const line = cell?.closest<HTMLElement>('[data-row]');
      if (!cell || !line) return;
      const row = demo.grid.getVisibleRows()[Number(line.dataset.row)];
      const column = demo.grid.getColumns()[Number(cell.dataset.col)];
      if (row && column) demo.grid.focusCell(String(row.id), column.id);
    });
    demo.toggle('Restore focus on refresh', true, (checked) => {
      const sort = current(grid);
      stop();
      grid.dispose();
      grid = build(checked, sort);
      demo.setGrid(grid);
      stop = watch(grid);
    });
    demo.button('Sort by age', () =>
      grid.setSort(
        grid.getState().query.sort.length
          ? []
          : [{ columnId: 'age', direction: 'asc' }],
      ),
    );
    demo.button('Refresh data', () => {
      data = data.map((row) => ({ ...row }));
      grid.setRows(data);
    });
    demo.button('Delete focused row', () => {
      const focus = grid.getFocusedCell();
      if (!focus) return;
      data = data.filter((row) => String(row.id) !== focus.rowId);
      grid.setRows(data);
    });
  },
} satisfies Example;
