import { mountGridDemo } from './_demo/index.js';
import {
  createFunctionRegistry,
  evaluateFormula,
  formatSheetNumber,
  toNumber,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'DOUBLE(A2)',
  'TAX(A3,0.2)',
  'A1+A2*2',
  'TAX(A1)',
  'CUBE(2)',
  '"n="&A2',
];

const snippet =
  "import { defineWarGrid, createFunctionRegistry, evaluateFormula, formatSheetNumber, toNumber } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { restrict: false };\nconst inputs: string[] = ['DOUBLE(A2)','TAX(A3,0.2)','A1+A2*2','TAX(A1)','CUBE(2)','\"n=\"&A2'];\nconst pairs = (): [string, string][] => (() => {const registry = createFunctionRegistry({ allow: s.restrict ? ['DOUBLE'] : undefined });\n      registry.register({ name: 'DOUBLE', minArgs: 1, maxArgs: 1, impl: ([a]) => Number(toNumber(a as number)) * 2 });\n      registry.register({ name: 'TAX', minArgs: 2, maxArgs: 2, impl: ([a, r]) => Number(toNumber(a as number)) * Number(toNumber(r as number)) });\n      const data = [10, 20, 30];\n      return inputs.map((v): [string, string] => {\n        const r = evaluateFormula(v, registry, { cell: (c, row) => (c === 0 ? (data[row] ?? null) : null) });\n        return [v, typeof r === 'number' ? formatSheetNumber(r) : String(r)];\n      });})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom function registration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Formula (A1=10, A2=20, A3=30)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F12',
  title: 'Custom function registration',
  description:
    'Applications register their own formula functions with a name, argument limits and an implementation; unknown or disallowed names give #NAME?.',
  expectedBehavior:
    'DOUBLE and TAX are registered at start. Using the registered name works; a name outside the allow list returns #NAME?.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFunctionRegistry',
      description: 'Registry with an optional allow list.',
    },
    {
      kind: 'Method',
      name: 'register',
      description: 'Add a SheetFunction.',
    },
    {
      kind: 'Function',
      name: 'evaluateFormula',
      description: 'Evaluate a formula against cells.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { restrict: false };
    const pairs = (): [string, string][] =>
      (() => {
        const registry = createFunctionRegistry({
          allow: s.restrict ? ['DOUBLE'] : undefined,
        });
        registry.register({
          name: 'DOUBLE',
          minArgs: 1,
          maxArgs: 1,
          impl: ([a]) => Number(toNumber(a as number)) * 2,
        });
        registry.register({
          name: 'TAX',
          minArgs: 2,
          maxArgs: 2,
          impl: ([a, r]) =>
            Number(toNumber(a as number)) * Number(toNumber(r as number)),
        });
        const data = [10, 20, 30];
        return inputs.map((v): [string, string] => {
          const r = evaluateFormula(v, registry, {
            cell: (c, row) => (c === 0 ? (data[row] ?? null) : null),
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
          header: 'Formula (A1=10, A2=20, A3=30)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Custom function registration',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Allow only DOUBLE', false, (checked) => {
      s.restrict = checked;
      update();
    });
  },
} satisfies Example;
