import { mountGridDemo } from './_demo/index.js';
import { getGridLinkItems } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridLinkItems } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const links = getGridLinkItems([{ label: 'Docs', href: 'https://docs.example' }, 'https://example.com/a', 'javascript:alert']);\n    const pairs: [string, string][] = [\n      ['Links kept', String(links.length)],\n      ['Labels', links.map((l) => l.label).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multiple links per cell\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F41',
  title: 'Multiple links per cell',
  description: 'A cell can hold several links; unsafe schemes are dropped.',
  expectedBehavior: 'Two safe links remain from three inputs.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridLinkItems',
      description:
        'Extracts link items from a cell value (array of strings/objects or a delimited string); unsafe schemes are dropped.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const links = getGridLinkItems([
      { label: 'Docs', href: 'https://docs.example' },
      'https://example.com/a',
      'javascript:alert',
    ]);
    const pairs: [string, string][] = [
      ['Links kept', String(links.length)],
      ['Labels', links.map((l) => l.label).join(', ')],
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
      label: 'Multiple links per cell',
    });
    void demo;
  },
} satisfies Example;
