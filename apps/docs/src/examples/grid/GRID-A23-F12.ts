import { mountGridDemo } from './_demo/index.js';
import { createLiveAnnouncer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'Sorted by Name ascending',
  'Sorted by Name ascending',
  '3 of 500 rows match',
  'Could not save the row',
];

const snippet =
  "import { defineWarGrid, createLiveAnnouncer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { assertive: false };\nconst inputs: string[] = ['Sorted by Name ascending','Sorted by Name ascending','3 of 500 rows match','Could not save the row'];\nconst pairs = (): [string, string][] => (() => {const host = document.createElement('div');\n      const announcer = createLiveAnnouncer(host, { label: 'Demo', clearAfter: 0 });\n      return inputs.map((v, i): [string, string] => {\n        announcer.announce(v, i === 3 || s.assertive ? 'assertive' : 'polite');\n        return [v, i === 3 || s.assertive ? 'assertive' : 'polite'];\n      });})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configurable live region announcer\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Message\", width: 260 },\n  { id: 'result', field: 'result', header: \"Region\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F12',
  title: 'Configurable live region announcer',
  description:
    'A polite and an assertive live region announce grid changes, repeat identical messages, and clear themselves.',
  expectedBehavior:
    'Each announcement appears in the live region log below the grid. The same text announced twice still reaches screen readers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLiveAnnouncer',
      description: 'Creates polite and assertive live regions in a container.',
    },
    {
      kind: 'Method',
      name: 'announce',
      description: 'Announce a message with a priority.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { assertive: false };
    const pairs = (): [string, string][] =>
      (() => {
        const host = document.createElement('div');
        const announcer = createLiveAnnouncer(host, {
          label: 'Demo',
          clearAfter: 0,
        });
        return inputs.map((v, i): [string, string] => {
          announcer.announce(
            v,
            i === 3 || s.assertive ? 'assertive' : 'polite',
          );
          return [v, i === 3 || s.assertive ? 'assertive' : 'polite'];
        });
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
        { id: 'input', field: 'input', header: 'Message', width: 260 },
        { id: 'result', field: 'result', header: 'Region', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Configurable live region announcer',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Announce everything assertively', false, (checked) => {
      s.assertive = checked;
      update();
    });
  },
} satisfies Example;
