import { mountGridDemo } from './_demo/index.js';
import {
  gridContentSlotNames,
  gridSlotFallbacks,
  gridVisibleOverlay,
  gridSlotContent,
  GridOverlayController,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridContentSlotNames, gridSlotFallbacks, gridVisibleOverlay, gridSlotContent, GridOverlayController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['No rows', gridVisibleOverlay({ rows: 0 })],\n      ['No rows + loading', gridVisibleOverlay({ rows: 0, loading: true })],\n      ['Loading + error', gridVisibleOverlay({ rows: 0, loading: true, error: true })],\n      ['Fallback empty text', gridSlotContent('empty', {})],\n      ['Slotted empty text', gridSlotContent('empty', { empty: 'Add your first row' })],\n      ['Slot names', gridContentSlotNames.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Named slots for custom content regions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F10',
  title: 'Named slots for custom content regions',
  description:
    'Named slots have default fallback content and only one of empty, loading or error is visible at a time.',
  expectedBehavior:
    'State changes switch the visible overlay and slotted content replaces the fallback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridContentSlotNames',
      description: 'gridContentSlotNames',
    },
    {
      kind: 'Function',
      name: 'gridSlotFallbacks',
      description: 'gridSlotFallbacks',
    },
    {
      kind: 'Function',
      name: 'gridVisibleOverlay',
      description:
        'Only one of empty, loading or error is visible; error beats loading beats empty.',
    },
    {
      kind: 'Function',
      name: 'gridSlotContent',
      description:
        'Slot content with default fallback when nothing is slotted.',
    },
    {
      kind: 'Function',
      name: 'GridOverlayController',
      description: 'showOverlay() forces an overlay; hide with none.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['No rows', gridVisibleOverlay({ rows: 0 })],
      ['No rows + loading', gridVisibleOverlay({ rows: 0, loading: true })],
      [
        'Loading + error',
        gridVisibleOverlay({ rows: 0, loading: true, error: true }),
      ],
      ['Fallback empty text', gridSlotContent('empty', {})],
      [
        'Slotted empty text',
        gridSlotContent('empty', { empty: 'Add your first row' }),
      ],
      ['Slot names', gridContentSlotNames.join(', ')],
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
      label: 'Named slots for custom content regions',
    });
    void demo;
  },
} satisfies Example;
