import { mountGridDemo } from './_demo/index.js';
import {
  gridCreateStore,
  gridSubscribeSlice,
  GridEventHook,
  gridRequireProvider,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCreateStore, gridSubscribeSlice, GridEventHook, gridRequireProvider } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst store = gridCreateStore({ sort: 'name', filter: 'a' });\nconst log: string[] = [];\nconst off = gridSubscribeSlice(store, (s) => s.sort, (v) => log.push('sort -> ' + v));\nstore.set({ sort: 'name', filter: 'b' });\nstore.set({ sort: 'age', filter: 'b' });\nconst handlers = new Set<(p: unknown) => void>();\nconst hook = new GridEventHook({ on: (_n, fn) => { handlers.add(fn); return () => handlers.delete(fn); } }, 'rowClick');\nhook.render(() => undefined);\nhook.render(() => undefined);\nhook.render(() => undefined);\nconst during = handlers.size;\nhook.unmount();\noff();\nlet error = '';\ntry { gridRequireProvider(undefined, 'useWarGridApi'); } catch (e) { error = (e as Error).message; }\n    const pairs: [string, string][] = [\n      ['Slice notifications', log.join(', ') || '(none)'],\n      ['Subscriptions after 3 renders', String(during)],\n      ['Subscriptions after unmount', String(handlers.size)],\n      ['Store subscribers after off()', String(store.subscriberCount)],\n      ['Outside provider', error],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"React Hooks: useWarGrid and useGridEvent\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F05',
  title: 'React Hooks: useWarGrid and useGridEvent',
  description:
    'Hooks subscribe to slices by reference equality, keep one event subscription per instance and fail loudly outside the provider.',
  expectedBehavior:
    'Unrelated state changes do not notify and re-renders keep a single subscription.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCreateStore',
      description: 'gridCreateStore',
    },
    {
      kind: 'Function',
      name: 'gridSubscribeSlice',
      description:
        'useGridState semantics: notify only when the selected slice changes by reference equality.',
    },
    {
      kind: 'Function',
      name: 'GridEventHook',
      description:
        'useGridEvent: one subscription per hook instance across re-renders; the handler is swapped, not resubscribed.',
    },
    {
      kind: 'Function',
      name: 'gridRequireProvider',
      description: 'Hooks outside the provider throw a descriptive error.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const store = gridCreateStore({ sort: 'name', filter: 'a' });
    const log: string[] = [];
    const off = gridSubscribeSlice(
      store,
      (s) => s.sort,
      (v) => log.push('sort -> ' + v),
    );
    store.set({ sort: 'name', filter: 'b' });
    store.set({ sort: 'age', filter: 'b' });
    const handlers = new Set<(p: unknown) => void>();
    const hook = new GridEventHook(
      {
        on: (_n, fn) => {
          handlers.add(fn);
          return () => handlers.delete(fn);
        },
      },
      'rowClick',
    );
    hook.render(() => undefined);
    hook.render(() => undefined);
    hook.render(() => undefined);
    const during = handlers.size;
    hook.unmount();
    off();
    let error = '';
    try {
      gridRequireProvider(undefined, 'useWarGridApi');
    } catch (e) {
      error = (e as Error).message;
    }
    const pairs: [string, string][] = [
      ['Slice notifications', log.join(', ') || '(none)'],
      ['Subscriptions after 3 renders', String(during)],
      ['Subscriptions after unmount', String(handlers.size)],
      ['Store subscribers after off()', String(store.subscriberCount)],
      ['Outside provider', error],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'React Hooks: useWarGrid and useGridEvent',
    });
    void demo;
  },
} satisfies Example;
