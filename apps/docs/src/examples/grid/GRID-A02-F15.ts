import { mountGridDemo } from './_demo/index.js';
import {
  gridFieldName,
  gridTypedColumn,
  gridRenderVisibleTemplates,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridFieldName, gridTypedColumn, gridRenderVisibleTemplates } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ninterface Person { name: string; age: number }\nconst rows: Person[] = Array.from({ length: 1000 }, (_, i) => ({ name: 'person' + i, age: 20 + (i % 50) }));\nlet rendered = 0;\nconst columns = [\n  gridTypedColumn<Person>((p) => p.name, (c) => { rendered += 1; return c.item.name.toUpperCase() + ' #' + c.rowIndex; }),\n  gridTypedColumn<Person>((p) => p.age),\n];\nconst out = gridRenderVisibleTemplates(rows, columns, 10, 12);\n    const pairs: [string, string][] = [\n      ['Resolved fields', columns.map((c) => c.field).join(', ')],\n      ['Rendered rows', out.map((r) => r.join(' / ')).join(' | ')],\n      ['Template calls', String(rendered) + ' of ' + rows.length + ' rows'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor Typed RenderFragment Templates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F15',
  title: 'Blazor Typed RenderFragment Templates',
  description:
    'Field selectors resolve property names without strings, templates get a typed row context and only visible rows are rendered.',
  expectedBehavior:
    'Three templates render out of a thousand rows and the field names come from selectors.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridFieldName',
      description:
        'Resolves the property name from a field selector, the TS analogue of Expression<Func<TItem, object>>.',
    },
    {
      kind: 'Function',
      name: 'gridTypedColumn',
      description: 'gridTypedColumn',
    },
    {
      kind: 'Function',
      name: 'gridRenderVisibleTemplates',
      description: 'Only the visible rows templates are rendered.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Person {
      name: string;
      age: number;
    }
    const rows: Person[] = Array.from({ length: 1000 }, (_, i) => ({
      name: 'person' + i,
      age: 20 + (i % 50),
    }));
    let rendered = 0;
    const columns = [
      gridTypedColumn<Person>(
        (p) => p.name,
        (c) => {
          rendered += 1;
          return c.item.name.toUpperCase() + ' #' + c.rowIndex;
        },
      ),
      gridTypedColumn<Person>((p) => p.age),
    ];
    const out = gridRenderVisibleTemplates(rows, columns, 10, 12);
    const pairs: [string, string][] = [
      ['Resolved fields', columns.map((c) => c.field).join(', ')],
      ['Rendered rows', out.map((r) => r.join(' / ')).join(' | ')],
      ['Template calls', String(rendered) + ' of ' + rows.length + ' rows'],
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
      label: 'Blazor Typed RenderFragment Templates',
    });
    void demo;
  },
} satisfies Example;
