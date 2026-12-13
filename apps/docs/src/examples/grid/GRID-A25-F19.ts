import { mountGridDemo } from './_demo/index.js';
import {
  gridCardLayoutExperimental,
  gridLayoutMode,
  gridBuildCard,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCardLayoutExperimental, gridLayoutMode, gridBuildCard } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cols = [\n  { field: 'name', header: 'Name', cardRole: 'title' as const },\n  { field: 'team', header: 'Team', cardRole: 'subtitle' as const },\n  { field: 'age', header: 'Age' },\n  { field: 'id', header: 'Id', cardRole: 'hidden' as const },\n];\nconst card = gridBuildCard({ name: 'Ana', team: 'Ventas', age: 30, id: 9 }, cols);\nconst layout = { mode: 'cards' as const, breakpoint: 600 };\n    const pairs: [string, string][] = [\n      ['Width 480', gridLayoutMode(480, layout)],\n      ['Width 900', gridLayoutMode(900, layout)],\n      ['Card title / subtitle', card.title + ' / ' + card.subtitle],\n      ['Card fields', card.fields.map((f) => f.label + ': ' + f.value).join(', ')],\n      ['Experimental', String(gridCardLayoutExperimental)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Card layout for narrow screens (experimental candidate)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F19',
  title: 'Card layout for narrow screens (experimental candidate)',
  description:
    "Below a breakpoint rows render as cards following each column's cardRole.",
  expectedBehavior:
    'A row becomes a card with title, subtitle and fields; hidden columns are omitted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCardLayoutExperimental',
      description: 'gridCardLayoutExperimental',
    },
    {
      kind: 'Function',
      name: 'gridLayoutMode',
      description:
        'Layout mode for the available width; the data and view state are never touched.',
    },
    {
      kind: 'Function',
      name: 'gridBuildCard',
      description:
        'Builds a card from a row following each columns cardRole; hidden columns are omitted.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = [
      { field: 'name', header: 'Name', cardRole: 'title' as const },
      { field: 'team', header: 'Team', cardRole: 'subtitle' as const },
      { field: 'age', header: 'Age' },
      { field: 'id', header: 'Id', cardRole: 'hidden' as const },
    ];
    const card = gridBuildCard(
      { name: 'Ana', team: 'Ventas', age: 30, id: 9 },
      cols,
    );
    const layout = { mode: 'cards' as const, breakpoint: 600 };
    const pairs: [string, string][] = [
      ['Width 480', gridLayoutMode(480, layout)],
      ['Width 900', gridLayoutMode(900, layout)],
      ['Card title / subtitle', card.title + ' / ' + card.subtitle],
      [
        'Card fields',
        card.fields.map((f) => f.label + ': ' + f.value).join(', '),
      ],
      ['Experimental', String(gridCardLayoutExperimental)],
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
      label: 'Card layout for narrow screens (experimental candidate)',
    });
    void demo;
  },
} satisfies Example;
