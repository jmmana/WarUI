import { mountGridDemo } from './_demo/index.js';
import { createGridScheduler } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridScheduler } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const events = [{ id: 'Standup', resource: 'Room 1', start: 9, end: 10 }, { id: 'Review', resource: 'Room 1', start: 11, end: 12 }];\n    const s = createGridScheduler(events, { availability: { 'Room 1': [8, 18] } });\n    const pairs: [string, string][] = [\n      ['Move Standup to 11', s.moveEvent('Standup', 11).reason ?? 'ok'],\n      ['Move Standup to 19', s.moveEvent('Standup', 19).reason ?? 'ok'],\n      ['Move Standup to 13', s.moveEvent('Standup', 13).reason ?? 'ok'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Event scheduler with conflicts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F14',
  title: 'Event scheduler with conflicts',
  description:
    'Events move across resource timelines with availability and conflict checks.',
  expectedBehavior: 'A move onto another booking is refused and reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridScheduler',
      description:
        'Finds conflicts for a resource and moves events, honouring availability and allowConflicts.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const events = [
      { id: 'Standup', resource: 'Room 1', start: 9, end: 10 },
      { id: 'Review', resource: 'Room 1', start: 11, end: 12 },
    ];
    const s = createGridScheduler(events, {
      availability: { 'Room 1': [8, 18] },
    });
    const pairs: [string, string][] = [
      ['Move Standup to 11', s.moveEvent('Standup', 11).reason ?? 'ok'],
      ['Move Standup to 19', s.moveEvent('Standup', 19).reason ?? 'ok'],
      ['Move Standup to 13', s.moveEvent('Standup', 13).reason ?? 'ok'],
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
      label: 'Event scheduler with conflicts',
    });
    void demo;
  },
} satisfies Example;
