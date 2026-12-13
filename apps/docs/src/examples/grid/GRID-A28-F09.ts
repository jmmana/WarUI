import { mountGridDemo } from './_demo/index.js';
import {
  wideColumnWindow,
  virtualizationOffNeedsConfirm,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, wideColumnWindow, virtualizationOffNeedsConfirm } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const on = wideColumnWindow(4000, 1000, 100, 500, { virtualization: true, overscan: 2 });\n    const off = wideColumnWindow(4000, 1000, 100, 500, { virtualization: false });\n    const pairs: [string, string][] = [\n      ['Virtualized columns', `${on.count} (${on.first}-${on.last})`],\n      ['Not virtualized', String(off.count)],\n      ['Disable needs confirm', String(virtualizationOffNeedsConfirm(500))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Wide 10K x 500 column virtualization\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F09',
  title: 'Wide 10K x 500 column virtualization',
  description:
    'With column virtualization only viewport plus overscan columns render; turning it off needs confirmation.',
  expectedBehavior:
    'Rendered columns stay near the viewport count versus all 500 when virtualization is off.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'wideColumnWindow',
      description:
        'Rendered column window: viewport plus overscan, or all columns when virtualization is off.',
    },
    {
      kind: 'Function',
      name: 'virtualizationOffNeedsConfirm',
      description:
        'Disabling virtualization on a wide grid needs a confirmation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const on = wideColumnWindow(4000, 1000, 100, 500, {
      virtualization: true,
      overscan: 2,
    });
    const off = wideColumnWindow(4000, 1000, 100, 500, {
      virtualization: false,
    });
    const pairs: [string, string][] = [
      ['Virtualized columns', `${on.count} (${on.first}-${on.last})`],
      ['Not virtualized', String(off.count)],
      ['Disable needs confirm', String(virtualizationOffNeedsConfirm(500))],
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
      label: 'Wide 10K x 500 column virtualization',
    });
    void demo;
  },
} satisfies Example;
