import { mountGridDemo } from './_demo/index.js';
import {
  gridTemplateContextGuard,
  GridEmbeddedViews,
  gridCreateEditorContext,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTemplateContextGuard, GridEmbeddedViews, gridCreateEditorContext } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst views = new GridEmbeddedViews();\nviews.update([0, 1, 2, 3, 4]);\nviews.update([3, 4, 5, 6, 7]);\nconst log: string[] = [];\nconst ctx = gridCreateEditorContext({ id: 7, name: 'Ana' }, 'Ana', 'name', (v) => log.push('commit ' + String(v)), () => log.push('cancel'));\nctx.commit('Ana Maria');\nctx.cancel();\n    const pairs: [string, string][] = [\n      ['Views alive after scroll', String(views.count)],\n      ['Views destroyed', String(views.destroyedCount)],\n      ['Context guard', String(gridTemplateContextGuard(null, ctx))],\n      ['Editor callbacks', log.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Angular ng-template Cell Templates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F12',
  title: 'Angular ng-template Cell Templates',
  description:
    'Cell templates get a typed context, their embedded views are destroyed outside the viewport and editors receive commit and cancel.',
  expectedBehavior:
    'Scrolling keeps the view count bounded and the editor callbacks fire.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTemplateContextGuard',
      description:
        'Mirrors the static ngTemplateContextGuard: gives templates a typed context.',
    },
    {
      kind: 'Function',
      name: 'GridEmbeddedViews',
      description:
        'Embedded view pool: views are destroyed when their rows leave the viewport, so the count stays bounded.',
    },
    {
      kind: 'Function',
      name: 'gridCreateEditorContext',
      description: 'gridCreateEditorContext',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const views = new GridEmbeddedViews();
    views.update([0, 1, 2, 3, 4]);
    views.update([3, 4, 5, 6, 7]);
    const log: string[] = [];
    const ctx = gridCreateEditorContext(
      { id: 7, name: 'Ana' },
      'Ana',
      'name',
      (v) => log.push('commit ' + String(v)),
      () => log.push('cancel'),
    );
    ctx.commit('Ana Maria');
    ctx.cancel();
    const pairs: [string, string][] = [
      ['Views alive after scroll', String(views.count)],
      ['Views destroyed', String(views.destroyedCount)],
      ['Context guard', String(gridTemplateContextGuard(null, ctx))],
      ['Editor callbacks', log.join(', ')],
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
      label: 'Angular ng-template Cell Templates',
    });
    void demo;
  },
} satisfies Example;
