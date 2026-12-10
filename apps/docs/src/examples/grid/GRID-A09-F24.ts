import { mountGridDemo } from './_demo/index.js';
import { sortByMagnitude, assertMagnitudeSort } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, sortByMagnitude, assertMagnitudeSort } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst values = [-8, 4, 10, -4, null];\nconst direction = s.t ? 'desc' : 'asc';\nlet remote = 'supported';\ntry {\n  assertMagnitudeSort({});\n} catch (error) {\n  remote = (error as Error).message;\n}\nreturn [\n  ['Signed values', values.map(String).join(', ')],\n  ['By magnitude, ' + direction, sortByMagnitude(values, { direction }).map(String).join(', ')],\n  ['Remote source without support', remote],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Magnitude sort\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A09-F24',
  title: 'Magnitude sort',
  description:
    'Numeric columns sort by absolute value in either direction. Equal magnitudes keep their original order, and null and NaN go to the configured end.',
  expectedBehavior:
    'The set -8, 4, 10 orders as 4, -8, 10 for ascending magnitude, and a source without support reports the capability error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'sortByMagnitude',
      description: 'Stable sort by absolute value.',
    },
    {
      kind: 'Function',
      name: 'assertMagnitudeSort',
      description:
        'Throws the capability error for a source without magnitude support.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const values = [-8, 4, 10, -4, null];
      const direction = s.t ? 'desc' : 'asc';
      let remote = 'supported';
      try {
        assertMagnitudeSort({});
      } catch (error) {
        remote = (error as Error).message;
      }
      return [
        ['Signed values', values.map(String).join(', ')],
        [
          'By magnitude, ' + direction,
          sortByMagnitude(values, { direction }).map(String).join(', '),
        ],
        ['Remote source without support', remote],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Magnitude sort',
    });
    demo.toggle('Descending', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
