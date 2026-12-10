import { mountGridDemo } from './_demo/index.js';
import {
  createFunctionRegistry,
  evaluateFormula,
  registerLookupFunctions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'MATCH("b",A1:A3,0)',
  'MATCH("C",A1:A3)',
  'INDEX(A1:C3,2,2)',
  'INDEX(A1:C3,4,1)',
  'VLOOKUP("B",A1:C3,3,FALSE)',
  'VLOOKUP("C",A1:C3,2)',
  'VLOOKUP("C",A1:C3,2,FALSE)',
  'CHOOSE(2,"x","y","z")',
];

const snippet =
  "import { defineWarGrid, createFunctionRegistry, evaluateFormula, registerLookupFunctions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['MATCH(\"b\",A1:A3,0)','MATCH(\"C\",A1:A3)','INDEX(A1:C3,2,2)','INDEX(A1:C3,4,1)','VLOOKUP(\"B\",A1:C3,3,FALSE)','VLOOKUP(\"C\",A1:C3,2)','VLOOKUP(\"C\",A1:C3,2,FALSE)','CHOOSE(2,\"x\",\"y\",\"z\")'];\nconst pairs = (): [string, string][] => (() => {const registry = createFunctionRegistry();\n      registerLookupFunctions(registry);\n      const sheet = [['A', 'apple', 1], ['B', 'banana', 2], ['D', 'dates', 4]];\n      return inputs.map((v): [string, string] => [v, String(evaluateFormula(v, registry, { cell: (c, r) => sheet[r]?.[c] ?? null }))]);})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Lookup and reference functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Formula (A1:C3 = key, name, qty)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F11',
  title: 'Lookup and reference functions',
  description:
    'MATCH, INDEX, VLOOKUP, HLOOKUP and CHOOSE find values in ranges, with #N/A and #REF! reported as error values.',
  expectedBehavior:
    'An exact VLOOKUP of a missing key returns #N/A; the approximate form finds the largest key not above the value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerLookupFunctions',
      description: 'Adds the lookup functions to a registry.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const pairs = (): [string, string][] =>
      (() => {
        const registry = createFunctionRegistry();
        registerLookupFunctions(registry);
        const sheet = [
          ['A', 'apple', 1],
          ['B', 'banana', 2],
          ['D', 'dates', 4],
        ];
        return inputs.map((v): [string, string] => [
          v,
          String(
            evaluateFormula(v, registry, {
              cell: (c, r) => sheet[r]?.[c] ?? null,
            }),
          ),
        ]);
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
          header: 'Formula (A1:C3 = key, name, qty)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Lookup and reference functions',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
