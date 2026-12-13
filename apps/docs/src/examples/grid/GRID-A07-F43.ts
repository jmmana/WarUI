import { mountGridDemo } from './_demo/index.js';
import { linkifyGridText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, linkifyGridText } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const segs = linkifyGridText('Docs at https://docs.example/start, mail help@example.com or https://evil.test', { domains: ['docs.example'], email: true });\n    const pairs: [string, string][] = [\n      ['Links', segs.filter((s) => s.href).map((s) => s.href).join(', ')],\n      ['Plain text kept', segs.filter((s) => !s.href).map((s) => s.text.trim()).join('|')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Automatic safe linkification\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F43',
  title: 'Automatic safe linkification',
  description: 'URLs and e-mails become links only when allowed.',
  expectedBehavior: 'Unlisted domains stay plain text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'linkifyGridText',
      description:
        'Splits text into plain and link segments, linkifying only allowed urls and e-mail addresses.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const segs = linkifyGridText(
      'Docs at https://docs.example/start, mail help@example.com or https://evil.test',
      { domains: ['docs.example'], email: true },
    );
    const pairs: [string, string][] = [
      [
        'Links',
        segs
          .filter((s) => s.href)
          .map((s) => s.href)
          .join(', '),
      ],
      [
        'Plain text kept',
        segs
          .filter((s) => !s.href)
          .map((s) => s.text.trim())
          .join('|'),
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
      label: 'Automatic safe linkification',
    });
    void demo;
  },
} satisfies Example;
