import { mountGridDemo } from './_demo/index.js';
import { percentile, summarize } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, percentile, summarize } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const s = summarize([900, 12, 14, 13, 15], 1);\n    const pairs: [string, string][] = [\n      ['Samples', String(s.count)],\n      ['p50', `${s.p50} ms`],\n      ['p95', `${s.p95} ms${s.lowConfidenceP95 ? ' (low confidence)' : ''}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Percentile statistics and warm-up control\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F03',
  title: 'Percentile statistics and warm-up control',
  description:
    'Summaries drop warm-up samples, show sample counts and flag p95 as low confidence under 20 samples.',
  expectedBehavior:
    'The slow warm-up sample is excluded and p95 is flagged low confidence.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'percentile',
      description:
        'Percentile of samples using nearest-rank or linear interpolation.',
    },
    {
      kind: 'Function',
      name: 'summarize',
      description:
        'Percentile of samples using nearest-rank or linear interpolation. / export function percentile(samples: readonly number[], p: number, method: WarGridPercentileMethod = 'nearest-rank'): number {   if (samples.length === 0) return NaN;   const s = [...samples].sort((a, b) => a - b);   if (method === 'nearest-rank') return s[Math.max(0, Math.ceil((p / 100)  s.length) - 1)] ?? NaN;   const pos = (p / 100)  (s.length - 1);   const lo = Math.floor(pos);   const hi = Math.ceil(pos);   return (s[lo] ?? 0) + ((s[hi] ?? 0) - (s[lo] ?? 0))  (pos - lo); }  / Summarises measured samples only; warm-up samples are dropped.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s = summarize([900, 12, 14, 13, 15], 1);
    const pairs: [string, string][] = [
      ['Samples', String(s.count)],
      ['p50', `${s.p50} ms`],
      ['p95', `${s.p95} ms${s.lowConfidenceP95 ? ' (low confidence)' : ''}`],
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
      label: 'Percentile statistics and warm-up control',
    });
    void demo;
  },
} satisfies Example;
