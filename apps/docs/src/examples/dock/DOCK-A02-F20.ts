import type { Example } from '../../lib/examples.js';
import {
  restoreSizes,
  saveSizes,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { restoreSizes, saveSizes, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const saved = saveSizes(layout);\n  const changed = JSON.parse(JSON.stringify(layout)) as DockLayout;\n  changed.root['sizes'] = [0.5, 0.5];\n  const restored = restoreSizes(changed, { ...saved, gone: [1, 1] });\n  let strict = '';\n  try {\n    restoreSizes(changed, { gone: [1] }, { strict: true });\n  } catch (cause) {\n    strict = (cause as Error).message;\n  }\n  return { saved, restored: restored.layout.root['sizes'], skipped: restored.skipped, strict };\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.25, 0.75],
    children: [
      {
        type: 'tabs',
        id: 'explorer',
        activePaneId: null,
        panes: [],
      },
      {
        type: 'split',
        id: 'right',
        orientation: 'vertical',
        sizes: [0.7, 0.3],
        children: [
          {
            type: 'documentArea',
            id: 'editor',
            activePaneId: null,
            panes: [],
          },
          {
            type: 'tabs',
            id: 'console',
            activePaneId: null,
            panes: [],
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const saved = saveSizes(layout);
  const changed = JSON.parse(JSON.stringify(layout)) as DockLayout;
  changed.root['sizes'] = [0.5, 0.5];
  const restored = restoreSizes(changed, { ...saved, gone: [1, 1] });
  let strict = '';
  try {
    restoreSizes(changed, { gone: [1] }, { strict: true });
  } catch (cause) {
    strict = (cause as Error).message;
  }
  return {
    saved,
    restored: restored.layout.root['sizes'],
    skipped: restored.skipped,
    strict,
  };
}

export default {
  featureId: 'DOCK-A02-F20',
  title: 'Persist and restore split sizes',
  description:
    'Sizes are saved by split id and restored later; unknown or mismatching splits are skipped, or rejected in strict mode.',
  expectedBehavior:
    'Run saves the sizes, changes them, restores them and shows what was skipped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'saveSizes',
      type: '(layout) => Record<string, number[]>',
      description: 'Sizes by split id.',
    },
    {
      kind: 'Function',
      name: 'restoreSizes',
      type: '(layout, saved, options?) => { layout, skipped }',
      description: 'Options: strict.',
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
