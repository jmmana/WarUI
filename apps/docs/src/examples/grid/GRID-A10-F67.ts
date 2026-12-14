import { mountGridDemo } from './_demo/index.js';
import {
  parseGridBigIntOperand,
  serializeGridFilterOperand,
  matchGridBigInt,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseGridBigIntOperand, serializeGridFilterOperand, matchGridBigInt } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = parseGridBigIntOperand('9007199254740993') ?? 0n;\n    const pairs: [string, string][] = [\n      ['Number says equal', String(Number(9007199254740993n) === Number(9007199254740992n))],\n      ['BigInt 9007199254740992 < operand', String(matchGridBigInt(9007199254740992n, 'lt', a))],\n      ['Serialised', serializeGridFilterOperand(a)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Exact BigInt filter operators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F67',
  title: 'Exact BigInt filter operators',
  description: 'BigInt operands compare exactly where Number would round.',
  expectedBehavior: 'Two values 2^53 apart compare unequal as BigInt.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseGridBigIntOperand',
      description:
        'Parses a BigInt filter operand; returns undefined for invalid text.',
    },
    {
      kind: 'Function',
      name: 'serializeGridFilterOperand',
      description:
        'Serialises an operand losslessly for persisted filter models.',
    },
    {
      kind: 'Function',
      name: 'matchGridBigInt',
      description: 'matchGridBigInt',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = parseGridBigIntOperand('9007199254740993') ?? 0n;
    const pairs: [string, string][] = [
      [
        'Number says equal',
        String(Number(9007199254740993n) === Number(9007199254740992n)),
      ],
      [
        'BigInt 9007199254740992 < operand',
        String(matchGridBigInt(9007199254740992n, 'lt', a)),
      ],
      ['Serialised', serializeGridFilterOperand(a)],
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
      label: 'Exact BigInt filter operators',
    });
    void demo;
  },
} satisfies Example;
