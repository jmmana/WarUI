import {
  collectSamples,
  createGrid,
  summarize,
  type CollectedSample,
  type ColumnDef,
  type PercentileMethod,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface SampleRow {
  key: string;
  run: number;
  kind: string;
  ms: string;
}

const columns: ColumnDef<SampleRow>[] = [
  { id: 'run', header: 'Iteration', field: 'run' },
  { id: 'kind', header: 'Kind', field: 'kind' },
  { id: 'ms', header: 'Duration (ms)', field: 'ms' },
];

const source = `const samples = collectSamples(sortOnce, { warmupIterations: 3, measuredIterations: 20 });
const summary = summarize(samples, { percentileMethod: 'nearest-rank' });
summary.p50; summary.p95; summary.p95LowConfidence;`;

let last: readonly CollectedSample[] | undefined;

function sortOnce() {
  let seed = 12345;
  const rows = Array.from({ length: 3000 }, (_, i) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return { id: i, value: seed };
  });
  const grid = createGrid({
    rows,
    columns: [{ id: 'value', field: 'value' }],
    getRowId: (r) => r.id,
    batching: 'sync',
    development: false,
  });
  grid.setSort([{ columnId: 'value', direction: 'asc' }]);
  grid.getVisibleRows();
  grid.dispose();
}

const fmt = (n: number | undefined) =>
  n === undefined ? 'unavailable' : n.toFixed(2);

export default {
  featureId: 'GRID-A28-F03',
  title: 'Percentile statistics and warm-up control',
  description:
    'Summarises iteration samples into p50, p95, min, max, mean and standard deviation, discarding warm-up iterations.',
  expectedBehavior:
    'After a run the summary shows p50 and p95 with sample counts. Warm-up samples are greyed out when shown and never counted. Changing the percentile method recomputes without rerunning.',
  controls: [
    {
      name: 'warmup',
      label: 'Warm-up iterations',
      type: 'number',
      default: 3,
      min: 0,
      max: 20,
    },
    {
      name: 'measured',
      label: 'Measured iterations',
      type: 'number',
      default: 20,
      min: 5,
      max: 200,
    },
    {
      name: 'method',
      label: 'Percentile method',
      type: 'select',
      default: 'nearest-rank',
      options: [
        { label: 'Nearest rank', value: 'nearest-rank' },
        { label: 'Linear interpolation', value: 'linear' },
      ],
    },
    {
      name: 'discarded',
      label: 'Show discarded samples',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'summarize',
      description: 'Computes a SampleSummary from samples.',
    },
    {
      kind: 'Method',
      name: 'collectSamples',
      description: 'Runs warm-up and measured iterations.',
    },
    {
      kind: 'Property',
      name: 'warmupIterations',
      description: 'Iterations discarded before measuring.',
    },
    {
      kind: 'Property',
      name: 'percentileMethod',
      description: 'nearest-rank or linear.',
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
    const method = values.method as PercentileMethod;
    const demo = mountGridDemo<SampleRow>(target, {
      label: 'Samples',
      data: [],
      columns,
      gridOptions: { getRowId: (row: SampleRow) => row.key },
      hideStatus: true,
      selection: 'none',
    });
    const summary = demo.output('Sample summary', 'No run yet', 'Summary');

    const show = () => {
      if (!last) return;
      const s = summarize(last, { percentileMethod: method });
      const rows = last
        .filter((x) => !x.warmup || values.discarded)
        .map((x) => ({
          key: String(x.index),
          run: x.index + 1,
          kind: x.warmup ? 'Warm-up (discarded)' : 'Measured',
          ms: x.durationMs.toFixed(3),
        }));
      demo.grid.setRows(rows);
      demo.refresh();
      const low = s.p95LowConfidence ? ' p95 low confidence.' : '';
      summary.value = `Method ${s.method}. p50: ${fmt(s.p50)} milliseconds (n=${s.count}). p95: ${fmt(s.p95)} milliseconds (n=${s.count}).${low} Min ${fmt(s.min)}, max ${fmt(s.max)}, mean ${fmt(s.mean)}, standard deviation ${fmt(s.stdDev)} milliseconds. Errors: ${s.errorCount}.`;
    };

    demo.button(
      'Run sort benchmark',
      () => {
        last = collectSamples(sortOnce, {
          warmupIterations: Number(values.warmup),
          measuredIterations: Number(values.measured),
        });
        show();
      },
      { primary: true },
    );
    show();
  },
} satisfies Example;
