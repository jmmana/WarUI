import { mountGridDemo } from './_demo/index.js';
import {
  gridConformanceCases,
  gridRunConformance,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridConformanceCases, gridRunConformance } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst make = (name: string, brokenSort: boolean): GridAdapterDriver => {\n  let rows: string[] = [];\n  return { name, mount: (r) => { rows = r.map((x) => String(x.id)); }, sort: () => { if (!brokenSort) rows = [...rows].sort(); }, visibleKeys: () => rows, destroy: () => { rows = []; } };\n};\nconst good = gridRunConformance(make('react', false));\nconst bad = gridRunConformance(make('legacy', true));\nconst withSkip = gridRunConformance(make('lit', false), [{ id: 'ssr-hydration', skip: { reason: 'no SSR in Lit adapter yet', issue: 'WARUI-123' }, run: () => false }]);\n    const pairs: [string, string][] = [\n      ['react', 'passed ' + good.passed.length + ', failed ' + good.failed.length],\n      ['legacy', 'passed ' + bad.passed.length + ', failed ' + bad.failed.join(', ')],\n      ['lit (skip)', withSkip.skipped.map((s) => s.id + ': ' + s.reason + ' (' + s.issue + ')').join('; ')],\n      ['Report JSON', JSON.stringify(good)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cross-Adapter Conformance Suite\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F27',
  title: 'Cross-Adapter Conformance Suite',
  description:
    'Every adapter implements one driver interface and runs the same catalogue; the parity report lists passes, failures and justified skips.',
  expectedBehavior:
    'The correct adapter passes everything and the broken one is reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridConformanceCases',
      description: 'gridConformanceCases',
    },
    {
      kind: 'Function',
      name: 'gridRunConformance',
      description:
        'Runs the catalogue against a driver; every skip must carry a justification and a linked issue.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const make = (name: string, brokenSort: boolean): GridAdapterDriver => {
      let rows: string[] = [];
      return {
        name,
        mount: (r) => {
          rows = r.map((x) => String(x.id));
        },
        sort: () => {
          if (!brokenSort) rows = [...rows].sort();
        },
        visibleKeys: () => rows,
        destroy: () => {
          rows = [];
        },
      };
    };
    const good = gridRunConformance(make('react', false));
    const bad = gridRunConformance(make('legacy', true));
    const withSkip = gridRunConformance(make('lit', false), [
      {
        id: 'ssr-hydration',
        skip: { reason: 'no SSR in Lit adapter yet', issue: 'WARUI-123' },
        run: () => false,
      },
    ]);
    const pairs: [string, string][] = [
      [
        'react',
        'passed ' + good.passed.length + ', failed ' + good.failed.length,
      ],
      [
        'legacy',
        'passed ' + bad.passed.length + ', failed ' + bad.failed.join(', '),
      ],
      [
        'lit (skip)',
        withSkip.skipped
          .map((s) => s.id + ': ' + s.reason + ' (' + s.issue + ')')
          .join('; '),
      ],
      ['Report JSON', JSON.stringify(good)],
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
      label: 'Cross-Adapter Conformance Suite',
    });
    void demo;
  },
} satisfies Example;
