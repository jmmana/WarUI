import { mountGridDemo } from './_demo/index.js';
import {
  gridSetDefaults,
  gridResetDefaults,
  gridMergeProviders,
  gridResolveRenderer,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSetDefaults, gridResetDefaults, gridMergeProviders, gridResolveRenderer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ngridResetDefaults();\ngridSetDefaults({ renderers: { boolean: 'check-icon' } });\nconst app = { renderers: { date: 'long-date', money: 'currency' } };\nconst section = { renderers: { date: 'short-date' } };\n    const pairs: [string, string][] = [\n      ['Global default (boolean)', String(gridResolveRenderer('boolean', undefined, []))],\n      ['App provider (money)', String(gridResolveRenderer('money', undefined, [app]))],\n      ['Nested provider (date)', String(gridResolveRenderer('date', undefined, [app, section]))],\n      ['Grid-level wins (date)', String(gridResolveRenderer('date', { date: 'iso-date' }, [app, section]))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"App-wide default renderers provider\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F35',
  title: 'App-wide default renderers provider',
  description:
    'A provider sets default renderers, nested providers merge and grid-level settings override them.',
  expectedBehavior:
    'The nearest provider wins and grid settings beat providers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSetDefaults',
      description: 'gridSetDefaults',
    },
    {
      kind: 'Function',
      name: 'gridResetDefaults',
      description: 'gridResetDefaults',
    },
    {
      kind: 'Function',
      name: 'gridMergeProviders',
      description:
        'Nested providers merge; the nearer provider wins per renderer.',
    },
    {
      kind: 'Function',
      name: 'gridResolveRenderer',
      description: 'Grid-level settings override provider defaults.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    gridResetDefaults();
    gridSetDefaults({ renderers: { boolean: 'check-icon' } });
    const app = { renderers: { date: 'long-date', money: 'currency' } };
    const section = { renderers: { date: 'short-date' } };
    const pairs: [string, string][] = [
      [
        'Global default (boolean)',
        String(gridResolveRenderer('boolean', undefined, [])),
      ],
      [
        'App provider (money)',
        String(gridResolveRenderer('money', undefined, [app])),
      ],
      [
        'Nested provider (date)',
        String(gridResolveRenderer('date', undefined, [app, section])),
      ],
      [
        'Grid-level wins (date)',
        String(
          gridResolveRenderer('date', { date: 'iso-date' }, [app, section]),
        ),
      ],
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
      label: 'App-wide default renderers provider',
    });
    void demo;
  },
} satisfies Example;
