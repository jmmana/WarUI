import { mountGridDemo } from './_demo/index.js';
import {
  createGridSeededRandom,
  createGridFixture,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridSeededRandom, createGridFixture } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const schema = { score: (r: () => number) => Math.floor(r() * 100) };\n    const a = createGridFixture(42, 3, schema);\n    const b = createGridFixture(42, 3, schema);\n    const c = createGridFixture(43, 3, schema);\n    const pairs: [string, string][] = [\n      ['Seed 42', a.map((r) => String(r.score)).join(', ')],\n      ['Seed 42 again equal', String(JSON.stringify(a) === JSON.stringify(b))],\n      ['Seed 43', c.map((r) => String(r.score)).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Seeded fixtures\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F12',
  title: 'Seeded fixtures',
  description: 'The same seed always generates the same rows.',
  expectedBehavior: 'Two runs with one seed match and another seed differs.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridSeededRandom',
      description: 'Deterministic pseudo-random generator (mulberry32).',
    },
    {
      kind: 'Function',
      name: 'createGridFixture',
      description:
        'Creates reproducible fixture rows from a schema of column generators.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const schema = { score: (r: () => number) => Math.floor(r() * 100) };
    const a = createGridFixture(42, 3, schema);
    const b = createGridFixture(42, 3, schema);
    const c = createGridFixture(43, 3, schema);
    const pairs: [string, string][] = [
      ['Seed 42', a.map((r) => String(r.score)).join(', ')],
      ['Seed 42 again equal', String(JSON.stringify(a) === JSON.stringify(b))],
      ['Seed 43', c.map((r) => String(r.score)).join(', ')],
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
      label: 'Seeded fixtures',
    });
    void demo;
  },
} satisfies Example;
