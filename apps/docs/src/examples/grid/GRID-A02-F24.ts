import { mountGridDemo } from './_demo/index.js';
import {
  gridHydrationId,
  gridRenderServerHtml,
  gridSerializeHandoff,
  gridReadHandoff,
  gridHydrationMatches,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridHydrationId, gridRenderServerHtml, gridSerializeHandoff, gridReadHandoff, gridHydrationMatches } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst opts = { initialRows: [{ name: 'Ana', n: 1 }, { name: 'Beto <b>', n: 2 }], idPrefix: 'grid-1' };\nconst server = gridRenderServerHtml(opts, ['name', 'n']);\nconst handoff = gridSerializeHandoff(opts);\nconst client = gridRenderServerHtml(gridReadHandoff(handoff), ['name', 'n']);\n    const pairs: [string, string][] = [\n      ['Server HTML start', server.slice(0, 70)],\n      ['Row count in ARIA', /aria-rowcount=\"(\\d+)\"/.exec(server)?.[1] ?? ''],\n      ['Hydration matches', String(gridHydrationMatches(server, client))],\n      ['Handoff size', String(handoff.length) + ' chars'],\n      ['Escaped text', server.includes('Beto &lt;b&gt;') ? 'yes' : 'no'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"SSR and Hydration per Adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F24',
  title: 'SSR and Hydration per Adapter',
  description:
    'The server renders HTML with ARIA roles and row counts and hands its data to the client, which renders identical markup.',
  expectedBehavior:
    'Server and client markup match and the ids are deterministic.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridHydrationId',
      description:
        'Hydration-safe ids: derived from the prefix and a counter, never random.',
    },
    {
      kind: 'Function',
      name: 'gridRenderServerHtml',
      description: 'Server HTML with correct ARIA roles and row counts.',
    },
    {
      kind: 'Function',
      name: 'gridSerializeHandoff',
      description:
        'Serialized state handoff: the client reuses the servers data.',
    },
    {
      kind: 'Function',
      name: 'gridReadHandoff',
      description: 'gridReadHandoff',
    },
    {
      kind: 'Function',
      name: 'gridHydrationMatches',
      description:
        'Hydration mismatch check: server and client render the same markup.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const opts = {
      initialRows: [
        { name: 'Ana', n: 1 },
        { name: 'Beto <b>', n: 2 },
      ],
      idPrefix: 'grid-1',
    };
    const server = gridRenderServerHtml(opts, ['name', 'n']);
    const handoff = gridSerializeHandoff(opts);
    const client = gridRenderServerHtml(gridReadHandoff(handoff), [
      'name',
      'n',
    ]);
    const pairs: [string, string][] = [
      ['Server HTML start', server.slice(0, 70)],
      ['Row count in ARIA', /aria-rowcount="(\d+)"/.exec(server)?.[1] ?? ''],
      ['Hydration matches', String(gridHydrationMatches(server, client))],
      ['Handoff size', String(handoff.length) + ' chars'],
      ['Escaped text', server.includes('Beto &lt;b&gt;') ? 'yes' : 'no'],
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
      label: 'SSR and Hydration per Adapter',
    });
    void demo;
  },
} satisfies Example;
