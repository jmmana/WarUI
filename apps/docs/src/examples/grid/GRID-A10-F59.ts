import { mountGridDemo } from './_demo/index.js';
import { createGridValueListFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridValueListFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridValueListFilter('exclude');\n    f.toggle('cancelled');\n    const saved = f.serialize();\n    const pairs: [string, string][] = [\n      ['\"cancelled\" passes', String(f.test('cancelled'))],\n      ['Brand new value passes', String(f.test('refunded'))],\n      ['Persisted', saved],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Include or exclude value lists\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F59',
  title: 'Include or exclude value lists',
  description:
    'A value list either includes only chosen values or excludes them and persists compactly.',
  expectedBehavior: 'Exclude mode keeps new values visible by default.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridValueListFilter',
      description:
        'Include or exclude value-list model: persisted as one of the two lists, never both.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridValueListFilter('exclude');
    f.toggle('cancelled');
    const saved = f.serialize();
    const pairs: [string, string][] = [
      ['"cancelled" passes', String(f.test('cancelled'))],
      ['Brand new value passes', String(f.test('refunded'))],
      ['Persisted', saved],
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
      label: 'Include or exclude value lists',
    });
    void demo;
  },
} satisfies Example;
