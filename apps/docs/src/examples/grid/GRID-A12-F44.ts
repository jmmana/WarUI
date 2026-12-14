import { mountGridDemo } from './_demo/index.js';
import {
  expandRangeForMerges,
  expandCutForMerges,
  nextNavigationStop,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, expandRangeForMerges, expandCutForMerges, nextNavigationStop } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst merges = [{ top: 1, left: 1, bottom: 2, right: 2 }, { top: 2, left: 3, bottom: 4, right: 4 }];\nconst bounds = { rows: 10, columns: 10 };\nconst r = (x: { top: number; left: number; bottom: number; right: number }) => `rows ${x.top}-${x.bottom}, columns ${x.left}-${x.right}`;\nconst p = (x: { row: number; column: number }) => `row ${x.row}, column ${x.column}`;\nreturn [\n  ['Select cells touching both merges', r(expandRangeForMerges({ top: 2, left: 2, bottom: 2, right: 3 }, merges))],\n  ['Subtract part of a merge', r(expandCutForMerges({ top: 1, left: 2, bottom: 1, right: 2 }, [merges[0]!]))],\n  ['Arrow right into the merge', p(nextNavigationStop({ row: 1, column: 0 }, 'right', merges, bounds))],\n  ['Arrow down out of the merge', p(nextNavigationStop({ row: 1, column: 1 }, 'down', merges, bounds))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Merge-aware range selection and navigation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F44',
  title: 'Merge-aware range selection and navigation',
  description:
    'A selection grows until it fully encloses every merge it touches, subtracting part of a merge removes the whole merge, and arrow keys treat a merge as one stop.',
  expectedBehavior:
    'Selections never cut a merge in half and keyboard navigation steps over merged cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'expandRangeForMerges',
      description: 'Grow a range to enclose every merge it touches.',
    },
    {
      kind: 'Function',
      name: 'expandCutForMerges',
      description:
        'Grow a subtracted rectangle so whole merges are deselected.',
    },
    {
      kind: 'Function',
      name: 'nextNavigationStop',
      description: 'Next cell for an arrow key with merges as one stop.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const merges = [
        { top: 1, left: 1, bottom: 2, right: 2 },
        { top: 2, left: 3, bottom: 4, right: 4 },
      ];
      const bounds = { rows: 10, columns: 10 };
      const r = (x: {
        top: number;
        left: number;
        bottom: number;
        right: number;
      }) => `rows ${x.top}-${x.bottom}, columns ${x.left}-${x.right}`;
      const p = (x: { row: number; column: number }) =>
        `row ${x.row}, column ${x.column}`;
      return [
        [
          'Select cells touching both merges',
          r(
            expandRangeForMerges(
              { top: 2, left: 2, bottom: 2, right: 3 },
              merges,
            ),
          ),
        ],
        [
          'Subtract part of a merge',
          r(
            expandCutForMerges({ top: 1, left: 2, bottom: 1, right: 2 }, [
              merges[0]!,
            ]),
          ),
        ],
        [
          'Arrow right into the merge',
          p(nextNavigationStop({ row: 1, column: 0 }, 'right', merges, bounds)),
        ],
        [
          'Arrow down out of the merge',
          p(nextNavigationStop({ row: 1, column: 1 }, 'down', merges, bounds)),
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
      label: 'Merge-aware range selection and navigation',
    });
    void demo;
  },
} satisfies Example;
