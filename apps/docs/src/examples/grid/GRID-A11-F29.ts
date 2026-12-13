import { mountGridDemo } from './_demo/index.js';
import { createKeyedNavigation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createKeyedNavigation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst nav = createKeyedNavigation({\n  resolve: (key) => (key === 'k42' ? { page: 4, index: 2 } : key === 'hidden' ? 'filtered' : null),\n  reveal: () => undefined,\n});\nconst known = nav.resolveRowLocation('k42');\nconst filtered = nav.resolveRowLocation('hidden');\nconst missing = nav.resolveRowLocation('gone');\nconst pairs: [string, string][] = [\n  ['Known key k42', known.status === 'ok' ? 'page ' + known.location.page + ', row ' + known.location.index : known.status],\n  ['Filtered key', filtered.status],\n  ['Removed key', missing.status],\n  ['Focused key (unchanged)', nav.focusedKey() ?? 'none'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Navigate to a row by stable key\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F29',
  title: 'Navigate to a row by stable key',
  description:
    'navigateToRow resolves a key to a page and row through the data model, reveals it and returns a typed result.',
  expectedBehavior:
    'A known key loads its page, unknown and filtered keys return typed results without moving focus, and the last rapid request wins.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createKeyedNavigation',
      description:
        'Creates navigateToRow, resolveRowLocation and automatic navigation for a focused key.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const nav = createKeyedNavigation({
      resolve: (key) =>
        key === 'k42'
          ? { page: 4, index: 2 }
          : key === 'hidden'
            ? 'filtered'
            : null,
      reveal: () => undefined,
    });
    const known = nav.resolveRowLocation('k42');
    const filtered = nav.resolveRowLocation('hidden');
    const missing = nav.resolveRowLocation('gone');
    const pairs: [string, string][] = [
      [
        'Known key k42',
        known.status === 'ok'
          ? 'page ' + known.location.page + ', row ' + known.location.index
          : known.status,
      ],
      ['Filtered key', filtered.status],
      ['Removed key', missing.status],
      ['Focused key (unchanged)', nav.focusedKey() ?? 'none'],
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
      label: 'Navigate to a row by stable key',
    });
    void demo;
  },
} satisfies Example;
