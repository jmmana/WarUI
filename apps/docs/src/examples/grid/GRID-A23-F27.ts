import { mountGridDemo } from './_demo/index.js';
import {
  GRID_SHORTCUTS,
  formatShortcutKeys,
  groupShortcuts,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, GRID_SHORTCUTS, formatShortcutKeys, groupShortcuts } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { q: \"\", platform: \"other\" };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const groups = groupShortcuts(s.q as string);\n      return [...groups.values()].flat().map((e): [string, string] => [e.group + ': ' + e.action, formatShortcutKeys(e.keys, s.platform as 'mac')]);})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Keyboard shortcut help and discoverability\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Action\", width: 260 },\n  { id: 'result', field: 'result', header: \"Keys\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F27',
  title: 'Keyboard shortcut help and discoverability',
  description:
    'A searchable shortcut list is grouped by task and shows the right keys for the platform.',
  expectedBehavior:
    'Filtering narrows the list; switching platform changes Ctrl to Command symbols.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Constant',
      name: 'GRID_SHORTCUTS',
      description: 'Default keyboard map.',
    },
    {
      kind: 'Function',
      name: 'formatShortcutKeys',
      description: 'Platform text for a shortcut.',
    },
    {
      kind: 'Function',
      name: 'groupShortcuts',
      description: 'Grouped and filtered list.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { q: '', platform: 'other' };
    const pairs = (): [string, string][] =>
      (() => {
        const groups = groupShortcuts(s.q as string);
        return [...groups.values()]
          .flat()
          .map((e): [string, string] => [
            e.group + ': ' + e.action,
            formatShortcutKeys(e.keys, s.platform as 'mac'),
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
        { id: 'input', field: 'input', header: 'Action', width: 260 },
        { id: 'result', field: 'result', header: 'Keys', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Keyboard shortcut help and discoverability',
    });
    const update = () => demo.grid.setRows(rows());
    demo.input('Search shortcuts', { value: '' }, (value) => {
      s.q = value;
      update();
    });
    demo.select(
      'Platform',
      [
        ['other', 'Windows / Linux'],
        ['mac', 'macOS'],
      ],
      (value) => {
        s.platform = value;
        update();
      },
      'other',
    );
  },
} satisfies Example;
