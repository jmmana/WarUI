import {
  createGrid,
  createBenchRunner,
  createScenarioRegistry,
  exportBenchResult,
  importBenchResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = await runner.run('my-scenario', { iterations: 5 });
const file = JSON.stringify(exportBenchResult(result, { data: 42 }));
const loaded = importBenchResult(file);`;

export default {
  featureId: 'GRID-A28-F15',
  title: 'Reproducibility manifest and result export',
  description:
    'Runs a scenario, exports the result as JSON and loads it again.',
  expectedBehavior:
    'The exported file keeps the raw samples and a manifest hash, and reading an edited file fails.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'exportBenchResult',
      description: 'Versioned JSON of a run.',
    },
    {
      kind: 'Method',
      name: 'importBenchResult',
      description: 'Validates an exported file.',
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
      label: 'Result export',
      height: 220,
    });
    const show = (values: Record<string, unknown>) =>
      lines.setRows(
        Object.entries(values).map(([id, value]) => ({
          id,
          value: String(value),
        })),
      );
    demo.button(
      'Run and export',
      () => {
        const registry = createScenarioRegistry();
        registry.register({
          id: 'list',
          label: 'List',
          operation: 'render',
          rows: 200,
          columns: 1,
          mount(container) {
            for (let i = 0; i < 200; i++)
              container.append(doc.createElement('p'));
            return { destroy: () => container.replaceChildren() };
          },
        });
        void createBenchRunner({ registry, host: doc.body })
          .run('list', { iterations: 5 })
          .then((result) => {
            const file = JSON.stringify(
              exportBenchResult(result, { data: 42 }),
            );
            const loaded = importBenchResult(file);
            show({ Samples: loaded.samples.length, Hash: loaded.manifestHash });
          });
      },
      { primary: true },
    );
  },
} satisfies Example;
