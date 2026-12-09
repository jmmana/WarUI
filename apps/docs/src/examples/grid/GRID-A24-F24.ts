import { mountGridDemo } from './_demo/index.js';
import { parseBooleanText, booleanWords } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['Sí', 'yes', 'Nein', 'oui', 'TRUE', '0', 'maybe', ''];

const snippet =
  "import { defineWarGrid, parseBooleanText, booleanWords } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { locale: \"es\" };\nconst inputs: string[] = ['S\u00ed','yes','Nein','oui','TRUE','0','maybe',''];\nconst compute = (v: string): string => String(parseBooleanText(v, s.locale as string));\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Locale-aware boolean text parsing\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F24',
  title: 'Locale-aware boolean text parsing',
  description:
    'Pasted or typed words such as "s\u00ed", "nein" or "oui" become true or false for boolean columns.',
  expectedBehavior:
    'Each word shows the parsed value for the locale; unknown words show undefined.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseBooleanText',
      description: 'Parse text to boolean or undefined.',
    },
    {
      kind: 'Function',
      name: 'booleanWords',
      description: 'Accepted words per language.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { locale: 'es' };
    const compute = (v: string): string =>
      String(parseBooleanText(v, s.locale as string));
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
      label: 'Locale-aware boolean text parsing',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Locale',
      [
        ['es', 'es'],
        ['de', 'de'],
        ['fr', 'fr'],
        ['en', 'en'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'es',
    );
  },
} satisfies Example;
