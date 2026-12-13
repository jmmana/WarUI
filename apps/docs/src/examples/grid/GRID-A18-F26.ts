import { mountGridDemo } from './_demo/index.js';
import {
  gridCompatibleColumns,
  GridChartEditor,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCompatibleColumns, GridChartEditor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst base = { version: 1 as const, type: 'bar', categories: ['Q1', 'Q2'], series: [{ name: 'Sales', values: [3, 5] }], axisTitles: {} };\nconst cols = [{ field: 'region', kind: 'text' as const }, { field: 'sales', kind: 'number' as const }, { field: 'cost', kind: 'number' as const }];\nconst editor = new GridChartEditor(base);\neditor.setType('line');\neditor.setAxisTitle('y', 'USD');\nconst afterEdits = JSON.stringify({ type: editor.current.type, y: editor.current.axisTitles.y });\neditor.undo();\n    const pairs: [string, string][] = [\n      ['Panels', editor.panels.join(', ')],\n      ['Columns for pie', gridCompatibleColumns('pie', cols).join(', ')],\n      ['After two edits', afterEdits],\n      ['After undo', JSON.stringify({ type: editor.current.type, y: editor.current.axisTitles.y ?? null })],\n      ['chartModelChange events', String(editor.changes.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chart editing panels for end users\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F26',
  title: 'Chart editing panels for end users',
  description:
    'Type, data and format panels edit the chart model, offer only compatible columns and support undo.',
  expectedBehavior:
    'Each change updates the model and undo reverts only the last one.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCompatibleColumns',
      description:
        'The data panel only offers columns compatible with the chart type.',
    },
    {
      kind: 'Function',
      name: 'GridChartEditor',
      description:
        'Editing session: each panel change updates the model; undo resets the last change.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = {
      version: 1 as const,
      type: 'bar',
      categories: ['Q1', 'Q2'],
      series: [{ name: 'Sales', values: [3, 5] }],
      axisTitles: {},
    };
    const cols = [
      { field: 'region', kind: 'text' as const },
      { field: 'sales', kind: 'number' as const },
      { field: 'cost', kind: 'number' as const },
    ];
    const editor = new GridChartEditor(base);
    editor.setType('line');
    editor.setAxisTitle('y', 'USD');
    const afterEdits = JSON.stringify({
      type: editor.current.type,
      y: editor.current.axisTitles.y,
    });
    editor.undo();
    const pairs: [string, string][] = [
      ['Panels', editor.panels.join(', ')],
      ['Columns for pie', gridCompatibleColumns('pie', cols).join(', ')],
      ['After two edits', afterEdits],
      [
        'After undo',
        JSON.stringify({
          type: editor.current.type,
          y: editor.current.axisTitles.y ?? null,
        }),
      ],
      ['chartModelChange events', String(editor.changes.length)],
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
      label: 'Chart editing panels for end users',
    });
    void demo;
  },
} satisfies Example;
