import { mountGridDemo } from './_demo/index.js';
import { formatGridJson } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, formatGridJson } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const o: Record<string, unknown> = { id: 7n, tags: ['a', 'b'] };\n    o.self = o;\n    const pairs: [string, string][] = [\n      ['Compact', formatGridJson({ a: 1, b: [1, 2] })],\n      ['Capped at 10', formatGridJson({ a: 'a long value' }, { maxLength: 10 })],\n      ['Cycle and BigInt', formatGridJson(o)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"JSON object formatter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F59',
  title: 'JSON object formatter',
  description: 'Object cells show compact or indented JSON with a length cap.',
  expectedBehavior: 'Cycles and BigInt do not break formatting.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatGridJson',
      description:
        'Formats an object cell as compact or indented JSON with a length cap and safe handling of cycles and BigInt.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const o: Record<string, unknown> = { id: 7n, tags: ['a', 'b'] };
    o.self = o;
    const pairs: [string, string][] = [
      ['Compact', formatGridJson({ a: 1, b: [1, 2] })],
      [
        'Capped at 10',
        formatGridJson({ a: 'a long value' }, { maxLength: 10 }),
      ],
      ['Cycle and BigInt', formatGridJson(o)],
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
      label: 'JSON object formatter',
    });
    void demo;
  },
} satisfies Example;
