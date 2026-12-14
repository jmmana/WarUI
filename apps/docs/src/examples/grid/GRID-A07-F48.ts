import { mountGridDemo } from './_demo/index.js';
import { resolveGridColumnInfo } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridColumnInfo } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = await resolveGridColumnInfo({ id: 'price', descriptionMarkdown: 'Unit price in **EUR**' });\n    const b = await resolveGridColumnInfo({ id: 'qty' }, () => Promise.resolve('Items ordered'));\n    const c = await resolveGridColumnInfo({ id: 'note' });\n    const pairs: [string, string][] = [\n      ['Static', a],\n      ['Provider', b],\n      ['Fallback', c],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Markdown column descriptions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F48',
  title: 'Markdown column descriptions',
  description:
    'Column info comes from Markdown or an async provider with fallbacks.',
  expectedBehavior: 'Static text wins, then the provider, then a fallback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridColumnInfo',
      description:
        'Resolves column info markdown from a static description or a provider, with a fallback.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const a = await resolveGridColumnInfo({
      id: 'price',
      descriptionMarkdown: 'Unit price in **EUR**',
    });
    const b = await resolveGridColumnInfo({ id: 'qty' }, () =>
      Promise.resolve('Items ordered'),
    );
    const c = await resolveGridColumnInfo({ id: 'note' });
    const pairs: [string, string][] = [
      ['Static', a],
      ['Provider', b],
      ['Fallback', c],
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
      label: 'Markdown column descriptions',
    });
    void demo;
  },
} satisfies Example;
