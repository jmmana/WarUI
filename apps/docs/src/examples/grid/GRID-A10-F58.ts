import { mountGridDemo } from './_demo/index.js';
import {
  resolveGridFiscalRange,
  getGridFiscalPeriod,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridFiscalRange, getGridFiscalPeriod } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const fmt = (r: { start: Date; end: Date }) => `${r.start.toISOString().slice(0, 10)} to ${r.end.toISOString().slice(0, 10)}`;\n    const pairs: [string, string][] = [\n      ['FY2026 (April start)', fmt(resolveGridFiscalRange(2026, 'year', 4))],\n      ['FY2026 Q1', fmt(resolveGridFiscalRange(2026, 'Q1', 4))],\n      ['10 May 2025 is', JSON.stringify(getGridFiscalPeriod(new Date(Date.UTC(2025, 4, 10)), 4))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Fiscal calendar predicates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F58',
  title: 'Fiscal calendar predicates',
  description:
    'Fiscal years and quarters resolve to date ranges for any start month.',
  expectedBehavior: 'A fiscal year starting in April ends the next March.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridFiscalRange',
      description:
        'Resolves a fiscal period to a [start, end) UTC range. fiscalYearStartMonth is 1-12 and the fiscal year is named for the calendar year it ends in.',
    },
    {
      kind: 'Function',
      name: 'getGridFiscalPeriod',
      description: 'Which fiscal quarter a date falls in.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const fmt = (r: { start: Date; end: Date }) =>
      `${r.start.toISOString().slice(0, 10)} to ${r.end.toISOString().slice(0, 10)}`;
    const pairs: [string, string][] = [
      ['FY2026 (April start)', fmt(resolveGridFiscalRange(2026, 'year', 4))],
      ['FY2026 Q1', fmt(resolveGridFiscalRange(2026, 'Q1', 4))],
      [
        '10 May 2025 is',
        JSON.stringify(getGridFiscalPeriod(new Date(Date.UTC(2025, 4, 10)), 4)),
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
      label: 'Fiscal calendar predicates',
    });
    void demo;
  },
} satisfies Example;
