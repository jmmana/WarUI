import { mountGridDemo } from './_demo/index.js';
import { toXlsxFormula, exportFormulaCells } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, toXlsxFormula, exportFormulaCells } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = exportFormulaCells(\n      [\n        { address: 'D2', formula: '=SUM([qty])', value: 12 },\n        { address: 'D3', formula: '=MYFN(A1)', value: 0 },\n      ],\n      new Set(['SUM']),\n      { qty: 'B' },\n      10,\n    );\n    const pairs: [string, string][] = [\n      ['D2 exported', `${r.cells[0]?.f} (cached ${String(r.cells[0]?.v)})`],\n      ['Warnings', r.warnings.map((w) => `${w.address}: ${w.message}`).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Formula export to XLSX\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F22',
  title: 'Formula export to XLSX',
  description:
    'Formulas export in standard XLSX syntax with cached values, structured references as A1 ranges and warnings for unsupported functions.',
  expectedBehavior:
    'The structured reference becomes a range and the custom function raises a warning with its address.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toXlsxFormula',
      description:
        'Converts a formula to standard XLSX syntax: no leading =, comma separators, structured refs to A1 ranges.',
    },
    {
      kind: 'Function',
      name: 'exportFormulaCells',
      description:
        'Builds export cells with cached values and warnings for unsupported functions.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = exportFormulaCells(
      [
        { address: 'D2', formula: '=SUM([qty])', value: 12 },
        { address: 'D3', formula: '=MYFN(A1)', value: 0 },
      ],
      new Set(['SUM']),
      { qty: 'B' },
      10,
    );
    const pairs: [string, string][] = [
      ['D2 exported', `${r.cells[0]?.f} (cached ${String(r.cells[0]?.v)})`],
      [
        'Warnings',
        r.warnings.map((w) => `${w.address}: ${w.message}`).join('; '),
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
      label: 'Formula export to XLSX',
    });
    void demo;
  },
} satisfies Example;
