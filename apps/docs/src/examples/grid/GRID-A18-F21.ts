import { mountGridDemo } from './_demo/index.js';
import {
  gridCheckPivotLimits,
  gridPivotBenchmarkSpec,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCheckPivotLimits, gridPivotBenchmarkSpec } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = Array.from({ length: 5000 }, (_, i) => ({ key: 'k' + (i % 120), v: i }));\nconst r = gridCheckPivotLimits(rows, 'key', 3, { maxDistinctKeys: 100, maxResultColumns: 200, maxSourceRows: 10000 });\n    const pairs: [string, string][] = [\n      ['Allowed', String(r.ok)],\n      ['Events', r.events.map((e) => e.limit + ' ' + e.actual + ' > ' + e.threshold).join('; ')],\n      ['Stats', 'rows ' + r.stats.rowCount + ', groups ' + r.stats.groupCount + ', result columns ' + r.stats.resultColumnCount],\n      ['Benchmark datasets', gridPivotBenchmarkSpec.datasets.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Performance Limits and Guardrails\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F21',
  title: 'Performance Limits and Guardrails',
  description:
    'Cardinality limits are checked before aggregation and report the limit name, actual value and threshold.',
  expectedBehavior:
    'Exceeding the distinct key and result column limits is reported with statistics.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCheckPivotLimits',
      description: 'Cheap cardinality check run before the full aggregation.',
    },
    {
      kind: 'Function',
      name: 'gridPivotBenchmarkSpec',
      description: 'Documented benchmark methodology specification.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 5000 }, (_, i) => ({
      key: 'k' + (i % 120),
      v: i,
    }));
    const r = gridCheckPivotLimits(rows, 'key', 3, {
      maxDistinctKeys: 100,
      maxResultColumns: 200,
      maxSourceRows: 10000,
    });
    const pairs: [string, string][] = [
      ['Allowed', String(r.ok)],
      [
        'Events',
        r.events
          .map((e) => e.limit + ' ' + e.actual + ' > ' + e.threshold)
          .join('; '),
      ],
      [
        'Stats',
        'rows ' +
          r.stats.rowCount +
          ', groups ' +
          r.stats.groupCount +
          ', result columns ' +
          r.stats.resultColumnCount,
      ],
      ['Benchmark datasets', gridPivotBenchmarkSpec.datasets.join(', ')],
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
      label: 'Performance Limits and Guardrails',
    });
    void demo;
  },
} satisfies Example;
