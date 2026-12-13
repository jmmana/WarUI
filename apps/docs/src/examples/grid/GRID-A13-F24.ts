import { mountGridDemo } from './_demo/index.js';
import {
  registerFormulaLanguage,
  formulaToLocalized,
  formulaToCanonical,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, registerFormulaLanguage, formulaToLocalized, formulaToCanonical } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    registerFormulaLanguage('es', { separator: ';', names: { SUM: 'SUMA', IF: 'SI' } });\n    const canonical = '=IF(A1>1,SUM(A1,B1),AVERAGE(A1,B1))';\n    const es = formulaToLocalized(canonical, 'es');\n    const pairs: [string, string][] = [\n      ['Canonical', canonical],\n      ['Spanish', es],\n      ['Back to canonical', formulaToCanonical(es, 'es')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Localized function names and separators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F24',
  title: 'Localized function names and separators',
  description:
    'Language packs translate function names and the argument separator, with canonical fallback for missing names.',
  expectedBehavior:
    'Spanish shows SUMA with semicolons and converts back to the canonical formula.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerFormulaLanguage',
      description:
        'Registers a language pack (function names and argument separator).',
    },
    {
      kind: 'Function',
      name: 'formulaToLocalized',
      description:
        'Canonical formula to localized text; missing translations fall back to the canonical name.',
    },
    {
      kind: 'Function',
      name: 'formulaToCanonical',
      description: 'Localized formula text back to canonical.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    registerFormulaLanguage('es', {
      separator: ';',
      names: { SUM: 'SUMA', IF: 'SI' },
    });
    const canonical = '=IF(A1>1,SUM(A1,B1),AVERAGE(A1,B1))';
    const es = formulaToLocalized(canonical, 'es');
    const pairs: [string, string][] = [
      ['Canonical', canonical],
      ['Spanish', es],
      ['Back to canonical', formulaToCanonical(es, 'es')],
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
      label: 'Localized function names and separators',
    });
    void demo;
  },
} satisfies Example;
