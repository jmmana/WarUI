import { mountGridDemo } from './_demo/index.js';
import {
  GridScrollScaler,
  GRID_MEASURED_SCROLL_LIMITS,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridScrollScaler, GRID_MEASURED_SCROLL_LIMITS } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const s = new GridScrollScaler(1_000_000_000, 10_000_000, 600);\n    const pairs: [string, string][] = [\n      ['Logical height', String(s.logicalHeight)],\n      ['Physical height', String(s.physicalHeight)],\n      ['Scale', s.getScrollScale().toFixed(1)],\n      ['Bottom reachable', String(s.toLogical(s.physicalHeight - 600) === s.logicalHeight - 600)],\n      ['Wheel +30px', String(s.applyWheel(5000, 30))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Beyond the browser scroll limit\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F12',
  title: 'Beyond the browser scroll limit',
  description:
    'A one-billion-pixel dataset is scaled into a capped physical scroll area.',
  expectedBehavior:
    'Scale is large, physical height is capped, the last row stays reachable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridScrollScaler',
      description:
        'Maps logical scroll offsets to a capped physical scroll height. Measured limits are indicative only.',
    },
    {
      kind: 'Function',
      name: 'GRID_MEASURED_SCROLL_LIMITS',
      description:
        'Indicative engine ceilings, measured values with the date they were observed (not guarantees).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s = new GridScrollScaler(1_000_000_000, 10_000_000, 600);
    const pairs: [string, string][] = [
      ['Logical height', String(s.logicalHeight)],
      ['Physical height', String(s.physicalHeight)],
      ['Scale', s.getScrollScale().toFixed(1)],
      [
        'Bottom reachable',
        String(s.toLogical(s.physicalHeight - 600) === s.logicalHeight - 600),
      ],
      ['Wheel +30px', String(s.applyWheel(5000, 30))],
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
      label: 'Beyond the browser scroll limit',
    });
    void demo;
  },
} satisfies Example;
