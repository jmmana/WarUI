import { mountGridDemo } from './_demo/index.js';
import { createCollationMatcher } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'José García',
  'Jose Garcia',
  'JOSÉ',
  'Émile Zola',
  'emile',
  'Zoë',
  'Zoe',
  'Ana',
];

const snippet =
  "import { defineWarGrid, createCollationMatcher } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { q: \"jose\", sens: \"base\", mode: \"contains\" };\nconst inputs: string[] = ['Jos\u00e9 Garc\u00eda','Jose Garcia','JOS\u00c9','\u00c9mile Zola','emile','Zo\u00eb','Zoe','Ana'];\nconst pairs = (): [string, string][] => (() => {const match = createCollationMatcher({ sensitivity: s.sens as 'base', mode: s.mode as 'contains' }); return inputs.map((v): [string, string] => [v, match(v, s.q as string) ? 'match' : 'no match']);})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Collation-aware text filtering\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F13',
  title: 'Collation-aware text filtering',
  description:
    'Text filters match with locale collation, so a search for "jose" finds "Jos\u00e9" when accents are ignored.',
  expectedBehavior:
    'Typing a query keeps the rows that match under the chosen sensitivity. Base ignores case and accents; accent keeps accents.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCollationMatcher',
      description:
        'Matcher with locale, sensitivity and contains / startsWith / equals modes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {
      q: 'jose',
      sens: 'base',
      mode: 'contains',
    };
    const pairs = (): [string, string][] =>
      (() => {
        const match = createCollationMatcher({
          sensitivity: s.sens as 'base',
          mode: s.mode as 'contains',
        });
        return inputs.map((v): [string, string] => [
          v,
          match(v, s.q as string) ? 'match' : 'no match',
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
        { id: 'input', field: 'input', header: 'Input', width: 260 },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Collation-aware text filtering',
    });
    const update = () => demo.grid.setRows(rows());
    demo.input('Filter text', { value: 'jose' }, (value) => {
      s.q = value;
      update();
    });
    demo.select(
      'Sensitivity',
      [
        ['base', 'base'],
        ['accent', 'accent'],
        ['case', 'case'],
        ['variant', 'variant'],
      ],
      (value) => {
        s.sens = value;
        update();
      },
      'base',
    );
    demo.select(
      'Mode',
      [
        ['contains', 'contains'],
        ['startsWith', 'startsWith'],
        ['equals', 'equals'],
      ],
      (value) => {
        s.mode = value;
        update();
      },
      'contains',
    );
  },
} satisfies Example;
