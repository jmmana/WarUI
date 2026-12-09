import { mountGridDemo } from './_demo/index.js';
import {
  createFunctionRegistry,
  evaluateFormula,
  registerDateFunctions,
  formatSerial,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'DATE(2026,14,5)',
  'YEAR("2026-12-09")',
  'WEEKDAY("2026-12-09",2)',
  'EDATE("2026-01-31",1)',
  'EOMONTH("2026-02-10",0)',
  'DAYS("2026-12-25","2026-12-09")',
  'TODAY()',
];

const snippet =
  "import { defineWarGrid, createFunctionRegistry, evaluateFormula, registerDateFunctions, formatSerial } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['DATE(2026,14,5)','YEAR(\"2026-12-09\")','WEEKDAY(\"2026-12-09\",2)','EDATE(\"2026-01-31\",1)','EOMONTH(\"2026-02-10\",0)','DAYS(\"2026-12-25\",\"2026-12-09\")','TODAY()'];\nconst pairs = (): [string, string][] => (() => {const registry = createFunctionRegistry();\n      registerDateFunctions(registry);\n      return inputs.map((v): [string, string] => {\n        const r = evaluateFormula(v, registry, { cell: () => null, context: { now: new Date('2026-12-09T15:30:00Z') } });\n        return [v, typeof r === 'number' ? (/^(DATE|EDATE|EOMONTH|TODAY)/.test(v) ? formatSerial(r) + ' (' + r + ')' : String(r)) : String(r)] ;\n      });})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Date and time functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Formula\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F10',
  title: 'Date and time functions',
  description:
    'DATE, YEAR, MONTH, DAY, WEEKDAY, EDATE, EOMONTH, DAYS, TODAY and NOW work on serial dates, and the volatile ones use an injectable clock.',
  expectedBehavior:
    'Results are shown as serial numbers and as dates; TODAY and NOW are marked volatile so they recalculate on every pass.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerDateFunctions',
      description: 'Adds the date functions to a registry.',
    },
    {
      kind: 'Function',
      name: 'toSerial',
      description: 'Date to serial number.',
    },
    {
      kind: 'Function',
      name: 'formatSerial',
      description: 'Serial number to ISO date.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const pairs = (): [string, string][] =>
      (() => {
        const registry = createFunctionRegistry();
        registerDateFunctions(registry);
        return inputs.map((v): [string, string] => {
          const r = evaluateFormula(v, registry, {
            cell: () => null,
            context: { now: new Date('2026-12-09T15:30:00Z') },
          });
          return [
            v,
            typeof r === 'number'
              ? /^(DATE|EDATE|EOMONTH|TODAY)/.test(v)
                ? formatSerial(r) + ' (' + r + ')'
                : String(r)
              : String(r),
          ];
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
        { id: 'input', field: 'input', header: 'Formula', width: 260 },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Date and time functions',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
