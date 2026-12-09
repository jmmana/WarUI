import { mountGridDemo } from './_demo/index.js';
import {
  createFunctionRegistry,
  evaluateFormula,
  formatSheetNumber,
  registerLogicTextFunctions,
  registerMathFunctions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'IF(A1>15,"big","small")',
  'AND(A1>5,A2>5)',
  'IFERROR(A1/0,"n/a")',
  'CONCAT("Total: ",SUM(A1:A3))',
  'LEN("😀ab")',
  'UPPER(A4)',
  'LEFT("warlock",3)',
  'MID("warlock",2,3)',
  'TRIM("  a   b  ")',
  'ISBLANK(A5)',
];

const snippet =
  "import { defineWarGrid, createFunctionRegistry, evaluateFormula, formatSheetNumber, registerLogicTextFunctions, registerMathFunctions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['IF(A1>15,\"big\",\"small\")','AND(A1>5,A2>5)','IFERROR(A1/0,\"n/a\")','CONCAT(\"Total: \",SUM(A1:A3))','LEN(\"\ud83d\ude00ab\")','UPPER(A4)','LEFT(\"warlock\",3)','MID(\"warlock\",2,3)','TRIM(\"  a   b  \")','ISBLANK(A5)'];\nconst pairs = (): [string, string][] => (() => {const registry = createFunctionRegistry();\n      registerLogicTextFunctions(registry);\n      registerMathFunctions(registry);\n      const data: (number | string | boolean | null)[] = [10, 20, 30, \"x\", null, 40];\n      return inputs.map((v): [string, string] => {\n        const r = evaluateFormula(v, registry, { cell: (c, row) => (c === 0 ? (data[row] ?? null) : c === 1 ? (row === 0 ? 'a' : null) : null) });\n        return [v, typeof r === 'number' ? formatSheetNumber(r) : String(r)];\n      });})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Built-in logical and text functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Formula (A1:A6 = 10, 20, 30, \\\"x\\\", blank, 40)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F09',
  title: 'Built-in logical and text functions',
  description:
    'IF, AND, OR, NOT, IFERROR, ISBLANK and common text functions work with the same coercion rules as the math set.',
  expectedBehavior:
    'IF picks by condition, IFERROR replaces errors, and text functions count characters rather than UTF-16 units.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerLogicTextFunctions',
      description: 'Adds logical and text functions to a registry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const pairs = (): [string, string][] =>
      (() => {
        const registry = createFunctionRegistry();
        registerLogicTextFunctions(registry);
        registerMathFunctions(registry);
        const data: (number | string | boolean | null)[] = [
          10,
          20,
          30,
          'x',
          null,
          40,
        ];
        return inputs.map((v): [string, string] => {
          const r = evaluateFormula(v, registry, {
            cell: (c, row) =>
              c === 0
                ? (data[row] ?? null)
                : c === 1
                  ? row === 0
                    ? 'a'
                    : null
                  : null,
          });
          return [v, typeof r === 'number' ? formatSheetNumber(r) : String(r)];
        });
      })();
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        {
          id: 'input',
          field: 'input',
          header: 'Formula (A1:A6 = 10, 20, 30, "x", blank, 40)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Built-in logical and text functions',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
