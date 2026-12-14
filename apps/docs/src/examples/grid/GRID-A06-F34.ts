import { mountGridDemo } from './_demo/index.js';
import { GridTailFollower } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridTailFollower } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = new GridTailFollower(100, 30, 300);\n    f.append(20);\n    const followed = f.scrollTop;\n    f.userScroll(500);\n    f.append(20);\n    const locked = f.scrollTop;\n    f.jumpToLatest();\n    const pairs: [string, string][] = [\n      ['Following appends: scrollTop', String(followed)],\n      ['After scrolling away, appending 20', 'scrollTop ' + locked],\n      ['Following after Jump to latest', String(f.following)],\n      ['scrollTop at latest', String(f.scrollTop)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Follow or lock a streaming tail\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F34',
  title: 'Follow or lock a streaming tail',
  description:
    'New rows follow the tail until you scroll away; Jump to latest resumes.',
  expectedBehavior:
    'Appends while locked do not move the view; jumping resumes following.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridTailFollower',
      description:
        'Follow-or-lock behaviour for a streaming list: follow the tail until the user scrolls away.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = new GridTailFollower(100, 30, 300);
    f.append(20);
    const followed = f.scrollTop;
    f.userScroll(500);
    f.append(20);
    const locked = f.scrollTop;
    f.jumpToLatest();
    const pairs: [string, string][] = [
      ['Following appends: scrollTop', String(followed)],
      ['After scrolling away, appending 20', 'scrollTop ' + locked],
      ['Following after Jump to latest', String(f.following)],
      ['scrollTop at latest', String(f.scrollTop)],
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
      label: 'Follow or lock a streaming tail',
    });
    void demo;
  },
} satisfies Example;
