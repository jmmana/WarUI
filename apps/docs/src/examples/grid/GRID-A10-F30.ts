import { mountGridDemo } from './_demo/index.js';
import {
  compileGridWildcard,
  parseGridFilterList,
  evaluateGridExtOperator,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, compileGridWildcard, parseGridFilterList, evaluateGridExtOperator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['\"a*c?\" vs ABxxcD', String(evaluateGridExtOperator('wildcard', 'ABxxcD', 'a*c?'))],\n      ['In list \"red, blue\"', String(evaluateGridExtOperator('inList', 'Blue', 'red, blue'))],\n      ['Not in list', String(evaluateGridExtOperator('notInList', 'Green', 'red, blue'))],\n      ['Ends with \"ing\"', String(evaluateGridExtOperator('endsWith', 'Filtering', 'ING'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Extended filter operators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F30',
  title: 'Extended filter operators',
  description:
    'Wildcards, list membership and affix operators extend the basics.',
  expectedBehavior:
    'Wildcards match patterns and lists match any listed value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'compileGridWildcard',
      description:
        'Compiles a wildcard pattern ( and ?) into a case-insensitive RegExp.',
    },
    {
      kind: 'Function',
      name: 'parseGridFilterList',
      description:
        "Parses a delimited list operand ('a, b; c') into trimmed values.",
    },
    {
      kind: 'Function',
      name: 'evaluateGridExtOperator',
      description: 'Evaluates an extended operator against a cell value.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        '"a*c?" vs ABxxcD',
        String(evaluateGridExtOperator('wildcard', 'ABxxcD', 'a*c?')),
      ],
      [
        'In list "red, blue"',
        String(evaluateGridExtOperator('inList', 'Blue', 'red, blue')),
      ],
      [
        'Not in list',
        String(evaluateGridExtOperator('notInList', 'Green', 'red, blue')),
      ],
      [
        'Ends with "ing"',
        String(evaluateGridExtOperator('endsWith', 'Filtering', 'ING')),
      ],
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
      label: 'Extended filter operators',
    });
    void demo;
  },
} satisfies Example;
