import { mountGridDemo } from './_demo/index.js';
import {
  parseGridBigInt,
  serializeGridBigInt,
  compareGridBigInt,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseGridBigInt, serializeGridBigInt, compareGridBigInt } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const big = parseGridBigInt('9007199254740993');\n    const pairs: [string, string][] = [\n      ['As Number', String(Number('9007199254740993'))],\n      ['As BigInt', serializeGridBigInt(big ?? 0n)],\n      ['Invalid', String(parseGridBigInt('1.5'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Exact BigInt column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F32',
  title: 'Exact BigInt column',
  description:
    'Integers beyond 2^53 parse, compare and serialise without losing precision.',
  expectedBehavior:
    'The Number conversion drifts while the BigInt stays exact.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseGridBigInt',
      description:
        'Parses a decimal string into an exact BigInt; returns undefined for invalid input.',
    },
    {
      kind: 'Function',
      name: 'serializeGridBigInt',
      description:
        'Serialises a BigInt as a string so JSON never loses precision.',
    },
    {
      kind: 'Function',
      name: 'compareGridBigInt',
      description: 'Compares two BigInt values for sorting.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const big = parseGridBigInt('9007199254740993');
    const pairs: [string, string][] = [
      ['As Number', String(Number('9007199254740993'))],
      ['As BigInt', serializeGridBigInt(big ?? 0n)],
      ['Invalid', String(parseGridBigInt('1.5'))],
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
      label: 'Exact BigInt column',
    });
    void demo;
  },
} satisfies Example;
