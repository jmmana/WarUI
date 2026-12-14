import { mountGridDemo } from './_demo/index.js';
import {
  createFunctionRegistry,
  evaluateFormula,
  formatSheetNumber,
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
  'SUM(A1:A6)',
  'AVERAGE(A1:A3)',
  'COUNT(A1:A6)',
  'COUNTA(A1:A6)',
  'MAX(A1:A6)',
  'ROUND(2.675,2)',
  'ROUND(1234,-2)',
  'MOD(-3,2)',
  'SQRT(-1)',
  'SUMIF(A1:A6,">15")',
  'COUNTIF(A1:A6,"x")',
  '0.1+0.2',
  'SUM(A1,"x")',
];

const snippet =
  "import { defineWarGrid, createFunctionRegistry, evaluateFormula, formatSheetNumber, registerMathFunctions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['SUM(A1:A6)','AVERAGE(A1:A3)','COUNT(A1:A6)','COUNTA(A1:A6)','MAX(A1:A6)','ROUND(2.675,2)','ROUND(1234,-2)','MOD(-3,2)','SQRT(-1)','SUMIF(A1:A6,\">15\")','COUNTIF(A1:A6,\"x\")','0.1+0.2','SUM(A1,\"x\")'];\nconst pairs = (): [string, string][] => (() => {const registry = createFunctionRegistry({ allow: s.allow ? undefined : undefined });\n      registerMathFunctions(registry);\n      const data: (number | string | boolean | null)[] = [10, 20, 30, \"x\", null, 40];\n      return inputs.map((v): [string, string] => {\n        const r = evaluateFormula(v, registry, { cell: (c, row) => (c === 0 ? (data[row] ?? null) : c === 1 ? (row === 0 ? 'a' : null) : null) });\n        return [v, typeof r === 'number' ? formatSheetNumber(r) : String(r)];\n      });})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Built-in math and aggregate functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Formula (A1:A6 = 10, 20, 30, \\\"x\\\", blank, 40)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F08',
  title: 'Built-in math and aggregate functions',
  description:
    'SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, ABS, MOD, POWER, SQRT, SUMIF and COUNTIF, with documented coercion for text and blanks.',
  expectedBehavior:
    'Text inside a SUM range is ignored. Direct text arguments that are not numbers return #VALUE!. 0.1+0.2 displays as 0.3.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerMathFunctions',
      description: 'Adds the math and aggregate functions to a registry.',
    },
    {
      kind: 'Function',
      name: 'matchesCriteria',
      description: 'COUNTIF/SUMIF criteria with operators and wildcards.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const pairs = (): [string, string][] =>
      (() => {
        const registry = createFunctionRegistry({
          allow: s.allow ? undefined : undefined,
        });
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
      label: 'Built-in math and aggregate functions',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
