import type { Example } from '../../lib/examples.js';
import { createPresetStore, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createPresetStore, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const store = createPresetStore();\n  const log: unknown[] = [];\n  store.savePreset('Edit', layout);\n  store.savePreset('Debug', { root: { type: 'tabs', id: 'dbg', activePaneId: null, panes: [] } });\n  log.push({ list: store.listPresets() });\n  store.applyPreset('Debug');\n  log.push({ active: store.activePreset });\n  store.deletePreset('Debug');\n  log.push({ list: store.listPresets(), active: store.activePreset ?? null });\n  return log;\n}\n";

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
  const store = createPresetStore();
  const log: unknown[] = [];
  store.savePreset('Edit', layout);
  store.savePreset('Debug', {
    root: { type: 'tabs', id: 'dbg', activePaneId: null, panes: [] },
  });
  log.push({ list: store.listPresets() });
  store.applyPreset('Debug');
  log.push({ active: store.activePreset });
  store.deletePreset('Debug');
  log.push({ list: store.listPresets(), active: store.activePreset ?? null });
  return log;
}

export default {
  featureId: 'DOCK-A01-F22',
  title: 'Named Layout Presets (Workspaces)',
  description:
    'Layouts can be saved under a name and applied later, like Edit or Debug workspaces.',
  expectedBehavior:
    'Run saves two presets, applies one and deletes it; the log shows the list and the active preset after each step.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPresetStore',
      type: '(initial?) => PresetStore',
      description: 'Holds named layouts.',
    },
    {
      kind: 'Method',
      name: 'savePreset / applyPreset / deletePreset / listPresets',
      type: '',
      description: 'Manage presets.',
    },
    {
      kind: 'Property',
      name: 'activePreset',
      type: 'string | undefined',
      description: 'Name of the last applied preset.',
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
