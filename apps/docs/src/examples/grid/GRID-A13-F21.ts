import { mountGridDemo } from './_demo/index.js';
import {
  gridCompatDifferences,
  compatAdd,
  getCompatibilityReport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCompatDifferences, compatAdd, getCompatibilityReport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['1 + \"2\" (warui)', String(compatAdd(1, '2', 'warui'))],\n      ['1 + \"2\" (spreadsheet)', String(compatAdd(1, '2', 'spreadsheet'))],\n      ['Documented differences', String(gridCompatDifferences.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"HyperFormula-compatible semantics evaluation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F21',
  title: 'HyperFormula-compatible semantics evaluation',
  description:
    'A compatibility profile switches only documented behaviours and a report lists each difference with its rationale.',
  expectedBehavior:
    'Adding numeric text errors in the warui profile and coerces in the spreadsheet profile.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCompatDifferences',
      description: 'gridCompatDifferences',
    },
    {
      kind: 'Function',
      name: 'compatAdd',
      description:
        'Evaluates an addition under the selected profile; only documented behaviours differ.',
    },
    {
      kind: 'Function',
      name: 'getCompatibilityReport',
      description: 'Report listing each documented difference with rationale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['1 + "2" (warui)', String(compatAdd(1, '2', 'warui'))],
      ['1 + "2" (spreadsheet)', String(compatAdd(1, '2', 'spreadsheet'))],
      ['Documented differences', String(gridCompatDifferences.length)],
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
      label: 'HyperFormula-compatible semantics evaluation',
    });
    void demo;
  },
} satisfies Example;
