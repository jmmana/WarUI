import type { Example } from '../../lib/examples.js';
import {
  SCHEMA_VERSION,
  getVersionInfo,
  saveLayout,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { SCHEMA_VERSION, getVersionInfo, saveLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const snap = saveLayout(layout, { appVersion: '2.3.0' });\n  return {\n    SCHEMA_VERSION,\n    current: getVersionInfo(snap),\n    legacy: getVersionInfo({ root: layout.root }),\n    future: getVersionInfo({ ...snap, schemaVersion: SCHEMA_VERSION + 1 }),\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      {
        type: 'tabs',
        id: 'left',
        activePaneId: 'a',
        panes: [
          {
            id: 'a',
            kind: 'tool',
            title: 'Explorer',
          },
          {
            id: 'b',
            kind: 'tool',
            title: 'Search',
          },
        ],
      },
      {
        type: 'documentArea',
        id: 'center',
        activePaneId: 'd1',
        panes: [
          {
            id: 'd1',
            kind: 'document',
            title: 'main.ts',
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const snap = saveLayout(layout, { appVersion: '2.3.0' });
  return {
    SCHEMA_VERSION,
    current: getVersionInfo(snap),
    legacy: getVersionInfo({ root: layout.root }),
    future: getVersionInfo({ ...snap, schemaVersion: SCHEMA_VERSION + 1 }),
  };
}

export default {
  featureId: 'DOCK-A01-F14',
  title: 'Versioned Layout Schema',
  description:
    'Snapshots carry schemaVersion and optional appVersion so old or newer files can be detected.',
  expectedBehavior:
    'Run shows version info for the current schema, a legacy snapshot without schemaVersion and a newer one.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Constant',
      name: 'SCHEMA_VERSION',
      type: 'number',
      description: 'Current schema version written by saveLayout.',
    },
    {
      kind: 'Function',
      name: 'getVersionInfo',
      type: '(snapshot) => { schemaVersion, appVersion, current, newer }',
      description: 'Reads the version fields.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    lab(target, { input: initial, run });
  },
} satisfies Example;
