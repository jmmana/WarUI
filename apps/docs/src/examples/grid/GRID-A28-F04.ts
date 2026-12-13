import {
  createGrid,
  createStandardDataset,
  runStandardSuite,
  standardOperations,
  type StandardColumnMix,
  type StandardOperation,
  type StandardRow,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, mountGridView } from './_demo/index.js';

const source = `const result = await runStandardSuite({
  datasetSeed: 42,
  mix: 'mixed',
  operations: ['render', 'sort', 'filter', 'group', 'edit'],
});
for (const r of result.results) console.log(r.operation, r.summary.p50, r.summary.p95);`;

const labels: Record<StandardOperation, string> = {
  render: 'Render',
  sort: 'Sort',
  filter: 'Filter',
  group: 'Group',
  edit: 'Edit',
};

export default {
  featureId: 'GRID-A28-F04',
  title: 'Standard 10K x 20 operation suite',
  description:
    'Runs render, sort, filter, group and edit on a deterministic 10,000 by 20 dataset and reports p50 and p95 per operation.',
  expectedBehavior:
    'Operations run in a fixed order, each with a warm-up, and fill a results grid with p50 and p95 in milliseconds.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'runStandardSuite',
      description: 'Runs the selected operations and returns p50 and p95.',
    },
    {
      kind: 'Method',
      name: 'createStandardDataset',
      description: 'Deterministic dataset from a seed and column mix.',
    },
    {
      kind: 'Property',
      name: 'operationTimingMarkers',
      description: 'Start and end performance mark names per operation.',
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
    const state: { seed: number; mix: StandardColumnMix } = {
      seed: 42,
      mix: 'mixed',
    };
    const build = () => {
      const ds = createStandardDataset({
        datasetSeed: state.seed,
        mix: state.mix,
      });
      return createGrid<StandardRow>({
        rows: ds.rows,
        columns: ds.columns,
        getRowId: (row) => row.id,
        batching: 'sync',
        defaultColDef: { sortable: true },
      });
    };
    const demo = mountGridDemo<StandardRow>(target, {
      grid: build(),
      label: 'Standard dataset',
      height: 300,
      selection: 'single',
      editable: [],
    });
    const rebuild = () => {
      const old = demo.grid;
      demo.setGrid(build());
      if (!old.isDisposed()) old.dispose();
    };
    demo.input(
      'Dataset seed',
      { type: 'number', value: '42', min: '0' },
      (value) => {
        const n = Number.parseInt(value, 10);
        if (Number.isSafeInteger(n) && n >= 0 && n !== state.seed) {
          state.seed = n;
          rebuild();
        }
      },
    );
    demo.select(
      'Column type mix',
      [
        ['text-heavy', 'Text-heavy'],
        ['numeric-heavy', 'Numeric-heavy'],
        ['mixed', 'Mixed'],
      ],
      (value) => {
        state.mix = value as StandardColumnMix;
        rebuild();
      },
      'mixed',
    );

    const doc = target.ownerDocument;
    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Operations';
    fieldset.append(legend);
    const checks = new Map<StandardOperation, HTMLInputElement>();
    for (const op of standardOperations) {
      const label = doc.createElement('label');
      label.style.marginInlineEnd = '12px';
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      checks.set(op, input);
      label.append(input, ` ${labels[op]}`);
      fieldset.append(label);
    }
    demo.toolbar.append(fieldset);

    const status = demo.output('Suite status', 'Not run yet', 'Suite run');
    type Result = {
      id: string;
      operation: string;
      p50: string;
      p95: string;
      samples: number;
    };
    const resultsGrid = createGrid<Result>({
      batching: 'sync',
      getRowId: (row) => row.id,
      rows: [],
      columns: [
        { id: 'operation', field: 'operation', header: 'Operation' },
        { id: 'p50', field: 'p50', header: 'p50 (ms)' },
        { id: 'p95', field: 'p95', header: 'p95 (ms)' },
        { id: 'samples', field: 'samples', header: 'Samples' },
      ],
    });
    const results = doc.createElement('div');
    demo.panel.before(results);
    mountGridView(results, resultsGrid, {
      label: 'Suite results',
      height: 220,
      selection: 'none',
      emptyText: 'Run the suite to see results',
    });

    const run = demo.button(
      'Run suite',
      () => {
        const operations = standardOperations.filter(
          (op) => checks.get(op)?.checked,
        );
        if (!operations.length) {
          status.value = 'Select at least one operation';
          return;
        }
        run.disabled = true;
        status.value = 'Running…';
        runStandardSuite({
          datasetSeed: state.seed,
          mix: state.mix,
          operations,
          iterations: 3,
          warmup: 1,
        })
          .then((result) => {
            const fmt = (n: number | undefined) =>
              n === undefined ? '—' : n.toFixed(1);
            resultsGrid.setRows(
              result.results.map((r) => ({
                id: r.operation,
                operation: labels[r.operation],
                p50: fmt(r.summary.p50),
                p95: fmt(r.summary.p95),
                samples: r.summary.count,
              })),
            );
            status.value = `Suite complete: ${result.results.length} operations`;
          })
          .catch((error: unknown) => {
            status.value = `Suite failed: ${error instanceof Error ? error.message : String(error)}`;
          })
          .finally(() => {
            run.disabled = false;
          });
      },
      { primary: true },
    );
  },
} satisfies Example;
