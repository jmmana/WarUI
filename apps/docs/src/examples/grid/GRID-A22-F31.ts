import { mountGridDemo } from './_demo/index.js';
import { createCommandSurfaces } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCommandSurfaces } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ninterface Row { id: string; status: string }\nconst ran: string[] = [];\nconst schema = createCommandSurfaces<Row>({\n  commands: [\n    { id: 'approve', label: 'Approve', icon: 'check', surfaces: ['rowColumn', 'cell', 'contextMenu'], when: (c) => c.row?.status === 'open', run: (c) => void ran.push('approve from ' + c.surface) },\n    { id: 'details', label: 'Details', surfaces: ['contextMenu', 'chartTooltip'], run: (c) => void ran.push('details from ' + c.surface) },\n  ],\n});\nconst open = { id: 'r1', status: 'open' };\nconst done = { id: 'r2', status: 'done' };\nschema.run('approve', { surface: 'cell', row: open, rowId: 'r1' });\nconst pairs: [string, string][] = [\n  ['Row column, open row', schema.forSurface({ surface: 'rowColumn', row: open }).inline.map((c) => c.label).join(', ')],\n  ['Row column, done row', schema.forSurface({ surface: 'rowColumn', row: done }).inline.map((c) => c.label).join(', ') || 'none'],\n  ['Context menu, open row', schema.forSurface({ surface: 'contextMenu', row: open }).inline.map((c) => c.label).join(', ')],\n  ['Handler ran', ran.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Declarative row and cell command buttons\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F31',
  title: 'Declarative row and cell command buttons',
  description:
    'One command schema places actions on row columns, cells, context menus and chart tooltips with one predicate and one handler.',
  expectedBehavior:
    'A command shows only on its enabled surfaces when its predicate passes, and its handler receives the surface, row and value.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCommandSurfaces',
      description: 'Creates the schema with forSurface and run.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Row {
      id: string;
      status: string;
    }
    const ran: string[] = [];
    const schema = createCommandSurfaces<Row>({
      commands: [
        {
          id: 'approve',
          label: 'Approve',
          icon: 'check',
          surfaces: ['rowColumn', 'cell', 'contextMenu'],
          when: (c) => c.row?.status === 'open',
          run: (c) => void ran.push('approve from ' + c.surface),
        },
        {
          id: 'details',
          label: 'Details',
          surfaces: ['contextMenu', 'chartTooltip'],
          run: (c) => void ran.push('details from ' + c.surface),
        },
      ],
    });
    const open = { id: 'r1', status: 'open' };
    const done = { id: 'r2', status: 'done' };
    schema.run('approve', { surface: 'cell', row: open, rowId: 'r1' });
    const pairs: [string, string][] = [
      [
        'Row column, open row',
        schema
          .forSurface({ surface: 'rowColumn', row: open })
          .inline.map((c) => c.label)
          .join(', '),
      ],
      [
        'Row column, done row',
        schema
          .forSurface({ surface: 'rowColumn', row: done })
          .inline.map((c) => c.label)
          .join(', ') || 'none',
      ],
      [
        'Context menu, open row',
        schema
          .forSurface({ surface: 'contextMenu', row: open })
          .inline.map((c) => c.label)
          .join(', '),
      ],
      ['Handler ran', ran.join(', ')],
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
      label: 'Declarative row and cell command buttons',
    });
    void demo;
  },
} satisfies Example;
