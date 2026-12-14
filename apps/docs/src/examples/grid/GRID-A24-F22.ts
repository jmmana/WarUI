import { mountGridDemo } from './_demo/index.js';
import { pseudoLocalize, translationCoverage } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'Sort ascending',
  'Filter {column}',
  'Rows selected: {n}',
  'Clear all filters',
];

const snippet =
  "import { defineWarGrid, pseudoLocalize, translationCoverage } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { pseudo: true, expand: \"0.3\" };\nconst inputs: string[] = ['Sort ascending','Filter {column}','Rows selected: {n}','Clear all filters'];\nconst compute = (v: string): string => s.pseudo ? pseudoLocalize(v, Number(s.expand)) : v;\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pseudo-localization and translation coverage mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F22',
  title: 'Pseudo-localization and translation coverage mode',
  description:
    'Pseudo-localized text exposes hard-coded strings and clipped layouts, and a coverage report lists missing keys.',
  expectedBehavior:
    'Every string shows accented, padded text in brackets; any string that stays plain was not routed through the catalog.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'pseudoLocalize',
      description: 'Accent, pad and bracket a message.',
    },
    {
      kind: 'Function',
      name: 'translationCoverage',
      description: 'Missing and unused keys.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { pseudo: true, expand: '0.3' };
    const compute = (v: string): string =>
      s.pseudo ? pseudoLocalize(v, Number(s.expand)) : v;
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Input', width: 260 },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Pseudo-localization and translation coverage mode',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Pseudo-localize', true, (checked) => {
      s.pseudo = checked;
      update();
    });
    demo.input('Expansion ratio', { value: '0.3' }, (value) => {
      s.expand = value;
      update();
    });
  },
} satisfies Example;
