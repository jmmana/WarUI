import { mountGridDemo } from './_demo/index.js';
import { createPaginationHub } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPaginationHub } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst announced: string[] = [];\nconst hub = createPaginationHub({ totalRows: 95, pageSize: 10, announce: (message) => void announced.push(message) });\nlet buttons = '';\nlet info = '';\nhub.attach({ part: 'buttons', render: (state) => void (buttons = 'page ' + (state.page + 1)) });\nhub.attach({ part: 'info', render: (state) => void (info = state.page + 1 + ' of ' + state.pageCount) });\nhub.commands.goToPage(4);\nhub.commands.setPageSize(20);\nconst pairs: [string, string][] = [\n  ['Buttons part', buttons],\n  ['Info part', info],\n  ['getPaginationState()', JSON.stringify(hub.getPaginationState())],\n  ['Announcements', announced.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom pager component and placement\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F37',
  title: 'Custom pager component and placement',
  description:
    'A custom pager or separate pager parts receive the pagination state and commands, anywhere on the page.',
  expectedBehavior:
    'Custom pagers change page and size through commands, parts stay in sync, and announcements and persistence still run.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPaginationHub',
      description: 'Creates getPaginationState, attach and the commands.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const announced: string[] = [];
    const hub = createPaginationHub({
      totalRows: 95,
      pageSize: 10,
      announce: (message) => void announced.push(message),
    });
    let buttons = '';
    let info = '';
    hub.attach({
      part: 'buttons',
      render: (state) => void (buttons = 'page ' + (state.page + 1)),
    });
    hub.attach({
      part: 'info',
      render: (state) =>
        void (info = state.page + 1 + ' of ' + state.pageCount),
    });
    hub.commands.goToPage(4);
    hub.commands.setPageSize(20);
    const pairs: [string, string][] = [
      ['Buttons part', buttons],
      ['Info part', info],
      ['getPaginationState()', JSON.stringify(hub.getPaginationState())],
      ['Announcements', announced.join(', ')],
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
      label: 'Custom pager component and placement',
    });
    void demo;
  },
} satisfies Example;
