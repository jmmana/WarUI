import { mountGridDemo } from './_demo/index.js';
import {
  GridInstanceTracker,
  gridMountEffect,
  gridSimulateStrictMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridInstanceTracker, gridMountEffect, gridSimulateStrictMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst tracker = new GridInstanceTracker();\nconst bus = new Set<() => void>();\nlet fired = 0;\nconst cleanup = gridSimulateStrictMode(() => gridMountEffect(tracker, bus, () => { fired += 1; }));\nbus.forEach((h) => h());\nconst active = tracker.getActiveInstanceCount();\ncleanup();\n    const pairs: [string, string][] = [\n      ['Instances created', String(tracker.created)],\n      ['Active after double mount', String(active)],\n      ['Callbacks fired for one event', String(fired)],\n      ['Active after unmount', String(tracker.getActiveInstanceCount())],\n      ['Warnings', String(tracker.warnings.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"React StrictMode Double-Mount Safety\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F07',
  title: 'React StrictMode Double-Mount Safety',
  description:
    'StrictMode mounts, cleans up and mounts again; the grid keeps exactly one core instance and no duplicate callbacks.',
  expectedBehavior:
    'After the double invocation one instance is active and an event fires one callback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridInstanceTracker',
      description:
        'Tracks active core instances so double-invoked effects leave exactly one.',
    },
    {
      kind: 'Function',
      name: 'gridMountEffect',
      description:
        'One mount effect with an idempotent cleanup that fully reverses setup.',
    },
    {
      kind: 'Function',
      name: 'gridSimulateStrictMode',
      description: 'React StrictMode: mount, cleanup, mount again.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tracker = new GridInstanceTracker();
    const bus = new Set<() => void>();
    let fired = 0;
    const cleanup = gridSimulateStrictMode(() =>
      gridMountEffect(tracker, bus, () => {
        fired += 1;
      }),
    );
    bus.forEach((h) => h());
    const active = tracker.getActiveInstanceCount();
    cleanup();
    const pairs: [string, string][] = [
      ['Instances created', String(tracker.created)],
      ['Active after double mount', String(active)],
      ['Callbacks fired for one event', String(fired)],
      ['Active after unmount', String(tracker.getActiveInstanceCount())],
      ['Warnings', String(tracker.warnings.length)],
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
      label: 'React StrictMode Double-Mount Safety',
    });
    void demo;
  },
} satisfies Example;
