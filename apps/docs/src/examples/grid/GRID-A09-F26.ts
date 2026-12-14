import { mountGridDemo } from './_demo/index.js';
import { addSortLevel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, addSortLevel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nlet levels: ReturnType<typeof addSortLevel>['levels'] = [];\nconst log: [string, string][] = [];\nfor (const [id, dir] of [['country', 'asc'], ['city', 'asc'], ['age', 'desc'], ['city', 'desc']] as const) {\n  const r = addSortLevel(levels, { columnId: id, direction: dir }, { max: 2, policy: s.t ? 'evict-oldest' : 'reject' });\n  levels = r.levels;\n  log.push(['Add ' + id + ' ' + dir, (r.limitReached ? r.limitReached.message : r.added ? 'added' : 'updated') + (r.evicted ? ', evicted ' + r.evicted : '') + ' -> ' + levels.map((l) => l.columnId + ' ' + l.direction).join(', ')]);\n}\nreturn log;\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Maximum active sort levels\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A09-F26',
  title: 'Maximum active sort levels',
  description:
    'A grid limits simultaneous sort levels. The overflow policy rejects the new level or evicts the oldest unlocked one, and changing the direction of an existing level never uses another slot.',
  expectedBehavior:
    'A third explicit level at cap two follows the policy, header and API updates share the rule, and cap zero allows no sorting.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'addSortLevel',
      description: 'Add or update a level under a cap and overflow policy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      let levels: ReturnType<typeof addSortLevel>['levels'] = [];
      const log: [string, string][] = [];
      for (const [id, dir] of [
        ['country', 'asc'],
        ['city', 'asc'],
        ['age', 'desc'],
        ['city', 'desc'],
      ] as const) {
        const r = addSortLevel(
          levels,
          { columnId: id, direction: dir },
          { max: 2, policy: s.t ? 'evict-oldest' : 'reject' },
        );
        levels = r.levels;
        log.push([
          'Add ' + id + ' ' + dir,
          (r.limitReached
            ? r.limitReached.message
            : r.added
              ? 'added'
              : 'updated') +
            (r.evicted ? ', evicted ' + r.evicted : '') +
            ' -> ' +
            levels.map((l) => l.columnId + ' ' + l.direction).join(', '),
        ]);
      }
      return log;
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
      label: 'Maximum active sort levels',
    });
    demo.toggle('Evict the oldest level', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
