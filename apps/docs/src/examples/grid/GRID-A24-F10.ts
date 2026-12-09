import { mountGridDemo } from './_demo/index.js';
import { parseLocaleDate, describeDatePattern } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '03/04/2026',
  '31/02/2026',
  '2026-12-09',
  '1.2.26',
  '12/25/2026',
  'hello',
];

const snippet =
  "import { defineWarGrid, parseLocaleDate, describeDatePattern } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { locale: \"en-US\" };\nconst inputs: string[] = ['03/04/2026','31/02/2026','2026-12-09','1.2.26','12/25/2026','hello'];\nconst compute = (v: string): string => parseLocaleDate(v, s.locale as string)?.toISOString().slice(0, 10) ?? 'invalid';\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Locale-aware date and time parsing in editors and filters\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F10',
  title: 'Locale-aware date and time parsing in editors and filters',
  description:
    'Typed dates are read with the field order of the active locale, so 03/04/2026 means different days in en-US and en-GB.',
  expectedBehavior:
    'The same text parses to different dates per locale; impossible dates such as 31/02 are rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseLocaleDate',
      description:
        'Parse a typed numeric date for a locale; undefined when invalid.',
    },
    {
      kind: 'Function',
      name: 'describeDatePattern',
      description: 'Field order and separator of a locale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { locale: 'en-US' };
    const compute = (v: string): string =>
      parseLocaleDate(v, s.locale as string)
        ?.toISOString()
        .slice(0, 10) ?? 'invalid';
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
      label: 'Locale-aware date and time parsing in editors and filters',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Locale',
      [
        ['en-US', 'en-US'],
        ['en-GB', 'en-GB'],
        ['de-DE', 'de-DE'],
        ['ja-JP', 'ja-JP'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'en-US',
    );
  },
} satisfies Example;
