import { mountGridDemo } from './_demo/index.js';
import { createDeferredResort } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createDeferredResort } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst d = createDeferredResort(\n  [{ id: 'Ship', priority: 1 }, { id: 'Test', priority: 2 }, { id: 'Plan', priority: 3 }],\n  (r) => r.id,\n  (a, b) => a.priority - b.priority,\n  s.t ? 'deferred' : 'immediate',\n);\nd.edit('Plan', { priority: 0 });\nconst before = d.rows().map((r) => r.id + '=' + r.priority).join(', ');\nconst dirty = d.sortDirty();\nd.refreshSort();\nreturn [\n  ['After editing Plan to priority 0', before],\n  ['Sort pending', String(dirty)],\n  ['After refresh', d.rows().map((r) => r.id + '=' + r.priority).join(', ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Deferred resort after updates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A09-F28',
  title: 'Deferred resort after updates',
  description:
    'A policy holds the committed row order while sort-key edits are applied, flags the sort as dirty and recalculates only on an explicit refresh.',
  expectedBehavior:
    'In deferred mode an edit changes the cell at once and keeps the row where it is. Refresh reorders, and immediate mode reorders after the edit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDeferredResort',
      description: 'Row order that follows edits immediately or on refresh.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const d = createDeferredResort(
        [
          { id: 'Ship', priority: 1 },
          { id: 'Test', priority: 2 },
          { id: 'Plan', priority: 3 },
        ],
        (r) => r.id,
        (a, b) => a.priority - b.priority,
        s.t ? 'deferred' : 'immediate',
      );
      d.edit('Plan', { priority: 0 });
      const before = d
        .rows()
        .map((r) => r.id + '=' + r.priority)
        .join(', ');
      const dirty = d.sortDirty();
      d.refreshSort();
      return [
        ['After editing Plan to priority 0', before],
        ['Sort pending', String(dirty)],
        [
          'After refresh',
          d
            .rows()
            .map((r) => r.id + '=' + r.priority)
            .join(', '),
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Deferred resort after updates',
    });
    demo.toggle('Deferred mode', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
