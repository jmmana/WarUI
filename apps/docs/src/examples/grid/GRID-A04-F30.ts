import { mountGridDemo } from './_demo/index.js';
import { createRevisionedReplica } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRevisionedReplica } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst r = createRevisionedReplica<{ id: string; qty: number }>((x) => x.id);\nr.hydrate([{ id: 'a', qty: 1 }, { id: 'b', qty: 2 }], 10);\nconst steps = [\n  r.apply({ revision: 11, upserts: [{ id: 'a', qty: 5 }] }),\n  r.apply({ revision: 11 }),\n  r.apply({ revision: 14, deletes: ['b'] }),\n];\nreturn [\n  ['Revision 11', steps[0]!],\n  ['Revision 11 again', steps[1]!],\n  ['Revision 14 (12 and 13 missing)', steps[2]!],\n  ['Needs a new snapshot', String(r.needsSnapshot())],\n  ['Rows served', r.query().map((x) => x.id + '=' + x.qty).join(', ') + ' at revision ' + r.revision()],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Revisioned Arrow replica\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F30',
  title: 'Revisioned Arrow replica',
  description:
    'A local replica hydrates from a snapshot and applies ordered upserts and deletes from a change feed. Queries read the latest committed revision, and a gap in the feed asks for a new snapshot.',
  expectedBehavior:
    'In-order changes apply, duplicates are ignored, and a missing revision flags the replica for snapshot recovery.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRevisionedReplica',
      description: 'Change-feed replica with gap detection.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const r = createRevisionedReplica<{ id: string; qty: number }>(
        (x) => x.id,
      );
      r.hydrate(
        [
          { id: 'a', qty: 1 },
          { id: 'b', qty: 2 },
        ],
        10,
      );
      const steps = [
        r.apply({ revision: 11, upserts: [{ id: 'a', qty: 5 }] }),
        r.apply({ revision: 11 }),
        r.apply({ revision: 14, deletes: ['b'] }),
      ];
      return [
        ['Revision 11', steps[0]!],
        ['Revision 11 again', steps[1]!],
        ['Revision 14 (12 and 13 missing)', steps[2]!],
        ['Needs a new snapshot', String(r.needsSnapshot())],
        [
          'Rows served',
          r
            .query()
            .map((x) => x.id + '=' + x.qty)
            .join(', ') +
            ' at revision ' +
            r.revision(),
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
      label: 'Revisioned Arrow replica',
    });
    void demo;
  },
} satisfies Example;
