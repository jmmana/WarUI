import { mountGridDemo } from './_demo/index.js';
import { createDragAutoExpand } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createDragAutoExpand } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst open = new Set<string>(['user']);\nconst queue: (() => void)[] = [];\nconst drag = createDragAutoExpand({\n  delay: 500,\n  collapseOnLeave: true,\n  restoreOnCancel: true,\n  isExpanded: (id) => open.has(id),\n  expand: (id) => open.add(id),\n  collapse: (id) => open.delete(id),\n  schedule: (fn) => {\n    queue.push(fn);\n    return () => queue.splice(queue.indexOf(fn), 1);\n  },\n});\ndrag.hover('folder');\nconst before = [...open].join(', ');\nqueue.shift()?.();\nconst during = [...open].join(', ');\ndrag.hover('user');\nconst left = [...open].join(', ');\nconst pairs: [string, string][] = [\n  ['Hover before the delay', before],\n  ['After the delay', during],\n  ['After leaving (user folder stays)', left],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Auto-expand collapsed rows during drag\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F22',
  title: 'Auto-expand collapsed rows during drag',
  description:
    'Hovering a collapsed parent while dragging expands it after a delay; parents opened by the drag can close again.',
  expectedBehavior:
    'The parent opens after the delay, closes on leave or cancel when configured, user-opened parents stay, and lazy children load before drop targets show.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDragAutoExpand',
      description:
        'Creates the drag controller with delay, collapseOnLeave and restoreOnCancel.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const open = new Set<string>(['user']);
    const queue: (() => void)[] = [];
    const drag = createDragAutoExpand({
      delay: 500,
      collapseOnLeave: true,
      restoreOnCancel: true,
      isExpanded: (id) => open.has(id),
      expand: (id) => open.add(id),
      collapse: (id) => open.delete(id),
      schedule: (fn) => {
        queue.push(fn);
        return () => queue.splice(queue.indexOf(fn), 1);
      },
    });
    drag.hover('folder');
    const before = [...open].join(', ');
    queue.shift()?.();
    const during = [...open].join(', ');
    drag.hover('user');
    const left = [...open].join(', ');
    const pairs: [string, string][] = [
      ['Hover before the delay', before],
      ['After the delay', during],
      ['After leaving (user folder stays)', left],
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
      label: 'Auto-expand collapsed rows during drag',
    });
    void demo;
  },
} satisfies Example;
