import {
  createGrid,
  defineWarGrid,
  runMemoryCheck,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = await runMemoryCheck({
  mount: (container) => {
    const grid = document.createElement('war-grid');
    grid.rowData = [{ id: 1, name: 'Ada' }];
    grid.columns = [{ id: 'name', field: 'name' }];
    container.append(grid);
    return { destroy: () => grid.remove() };
  },
});`;

export default {
  featureId: 'GRID-A28-F06',
  title: 'Memory footprint and leak check',
  description:
    'Mounts and destroys a real grid repeatedly and reports memory and leftover nodes.',
  expectedBehavior:
    'The check names the memory source, the retained bytes, the leftover nodes and a verdict when memory can be read.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'runMemoryCheck',
      description: 'Mount, operate and destroy cycles with memory readings.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    type Line = { id: string; value: string };
    const lines = createGrid<Line>({
      batching: 'sync',
      getRowId: (row) => row.id,
      rows: [{ id: 'Status', value: 'Not run yet' }],
      columns: [
        { id: 'id', field: 'id', header: 'Measure' },
        { id: 'value', field: 'value', header: 'Value' },
      ],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: lines,
      label: 'Memory check',
      height: 220,
    });
    const show = (values: Record<string, unknown>) =>
      lines.setRows(
        Object.entries(values).map(([id, value]) => ({
          id,
          value: String(value),
        })),
      );
    const button = demo.button(
      'Check memory',
      () => {
        button.disabled = true;
        show({ Status: 'Running…' });
        void runMemoryCheck({
          host: doc.body,
          leakCycles: 5,
          mount: (container) => {
            const grid = doc.createElement('war-grid') as HTMLElement & {
              rowData: object[];
              columns: object[];
            };
            grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
            grid.rowData = Array.from({ length: 1000 }, (_, id) => ({
              id,
              name: `Row ${id}`,
            }));
            container.append(grid);
            return { destroy: () => grid.remove() };
          },
        })
          .then((result) => {
            show({
              Source: result.memoryApiAvailability,
              'Retained bytes': result.retainedDeltaBytes ?? 'unavailable',
              'Leftover nodes': result.leftoverNodes,
              Leak:
                result.leaking === undefined
                  ? 'no verdict'
                  : result.leaking
                    ? 'yes'
                    : 'no',
            });
          })
          .finally(() => (button.disabled = false));
      },
      { primary: true },
    );
  },
} satisfies Example;
