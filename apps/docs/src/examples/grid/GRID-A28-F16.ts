import { createGrid, significanceTest } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = significanceTest(baselineMs, candidateMs);
console.log(result.verdict, result.pValue);`;

export default {
  featureId: 'GRID-A28-F16',
  title: 'Noise detection and significance testing',
  description:
    'Compares two sets of durations and says whether the difference is real.',
  expectedBehavior:
    'Clearly slower runs get a slower verdict; overlapping runs are inconclusive.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'significanceTest',
      description: 'Verdict, p value and intervals for two runs.',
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
      label: 'Run comparison',
      height: 220,
    });
    const show = (values: Record<string, unknown>) =>
      lines.setRows(
        Object.entries(values).map(([id, value]) => ({
          id,
          value: String(value),
        })),
      );
    const base = [10, 11, 10, 12, 11, 10, 11, 12];
    let offset = 0;
    demo.button(
      'Compare runs',
      () => {
        offset = offset ? 0 : 6;
        const result = significanceTest(
          base,
          base.map((value) => value + offset),
        );
        show({
          Verdict: result.verdict,
          'p value': result.pValue?.toFixed(4),
          Samples: `${base.length} and ${base.length}`,
        });
      },
      { primary: true },
    );
  },
} satisfies Example;
