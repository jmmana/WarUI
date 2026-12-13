import { mountGridDemo } from './_demo/index.js';
import { gridWritable, createSvelteGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridWritable, createSvelteGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = gridWritable(['a', 'b']);\n    const server = createSvelteGrid(rows, { hasDom: false });\n    server.mount();\n    const client = createSvelteGrid(rows, { hasDom: true });\n    client.mount();\n    rows.set(['a', 'b', 'c']);\n    let released = 0;\n    client.openEditor(1, { destroy: () => { released++; } });\n    client.recycle(1);\n    const pairs: [string, string][] = [\n      ['Server mounted', String(server.mounted)],\n      ['Client mounted', String(client.mounted)],\n      ['Client rows', client.rows.join(', ')],\n      ['Applies after one change', String(client.applies)],\n      ['Editors released', String(released)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Svelte and SvelteKit adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F34',
  title: 'Svelte and SvelteKit adapter',
  description:
    'Store-driven rows apply once per change and SSR skips DOM work.',
  expectedBehavior:
    'Server pass mounts nothing; client mounts one grid; a recycled editor is destroyed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridWritable',
      description: 'Minimal Svelte-style writable store.',
    },
    {
      kind: 'Function',
      name: 'createSvelteGrid',
      description:
        'Svelte grid adapter: reactive rows update once, SSR does not touch the DOM, editors are released on recycle.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = gridWritable(['a', 'b']);
    const server = createSvelteGrid(rows, { hasDom: false });
    server.mount();
    const client = createSvelteGrid(rows, { hasDom: true });
    client.mount();
    rows.set(['a', 'b', 'c']);
    let released = 0;
    client.openEditor(1, {
      destroy: () => {
        released++;
      },
    });
    client.recycle(1);
    const pairs: [string, string][] = [
      ['Server mounted', String(server.mounted)],
      ['Client mounted', String(client.mounted)],
      ['Client rows', client.rows.join(', ')],
      ['Applies after one change', String(client.applies)],
      ['Editors released', String(released)],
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
      label: 'Svelte and SvelteKit adapter',
    });
    void demo;
  },
} satisfies Example;
