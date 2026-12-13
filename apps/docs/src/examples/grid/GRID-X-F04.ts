import { mountGridDemo } from './_demo/index.js';
import {
  getGridWorkspacePanels,
  validateGridWorkspace,
  restoreGridWorkspace,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridWorkspacePanels, validateGridWorkspace, restoreGridWorkspace } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const layout: WarGridLayoutNode = { type: 'split', direction: 'row', sizes: [30, 70], children: [{ type: 'panel', id: 'filters' }, { type: 'tabs', active: 0, children: [{ type: 'panel', id: 'orders' }, { type: 'panel', id: 'chart' }] }] };\n    let restored = 'ok';\n    try {\n      restoreGridWorkspace('{\"type\":\"tabs\",\"active\":3,\"children\":[]}');\n    } catch (e) {\n      restored = (e as Error).message;\n    }\n    const pairs: [string, string][] = [\n      ['Panels', getGridWorkspacePanels(layout).join(', ')],\n      ['Errors', String(validateGridWorkspace(layout).length)],\n      ['Invalid restore', restored],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multi-panel dashboard layout\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F04',
  title: 'Multi-panel dashboard layout',
  description:
    'A tree of splits and tabs describes panels and round-trips through JSON.',
  expectedBehavior: 'Invalid layouts are rejected on restore.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridWorkspacePanels',
      description: 'Lists panel ids in a layout tree.',
    },
    {
      kind: 'Function',
      name: 'validateGridWorkspace',
      description:
        'Validates a layout: split sizes sum to 100, unique panel ids and tab index in range.',
    },
    {
      kind: 'Function',
      name: 'restoreGridWorkspace',
      description:
        'Round-trips a workspace through JSON, rejecting invalid layouts.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const layout: WarGridLayoutNode = {
      type: 'split',
      direction: 'row',
      sizes: [30, 70],
      children: [
        { type: 'panel', id: 'filters' },
        {
          type: 'tabs',
          active: 0,
          children: [
            { type: 'panel', id: 'orders' },
            { type: 'panel', id: 'chart' },
          ],
        },
      ],
    };
    let restored = 'ok';
    try {
      restoreGridWorkspace('{"type":"tabs","active":3,"children":[]}');
    } catch (e) {
      restored = (e as Error).message;
    }
    const pairs: [string, string][] = [
      ['Panels', getGridWorkspacePanels(layout).join(', ')],
      ['Errors', String(validateGridWorkspace(layout).length)],
      ['Invalid restore', restored],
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
      label: 'Multi-panel dashboard layout',
    });
    void demo;
  },
} satisfies Example;
