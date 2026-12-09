import type { Example } from '../../lib/examples.js';
import {
  createLayoutStorage,
  createMemoryAdapter,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createLayoutStorage, createMemoryAdapter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nasync function run(input: unknown) {\n  const layout = input as DockLayout;\n  const storage = createLayoutStorage({ adapter: createMemoryAdapter(), storageKey: 'demo' });\n  const saved = await storage.saveToStorage(layout);\n  const loaded = await storage.loadFromStorage();\n  const errors: string[] = [];\n  const failing = createLayoutStorage({\n    adapter: {\n      read: () => null,\n      write: () => {\n        throw new Error('quota exceeded');\n      },\n      remove: () => undefined,\n    },\n  });\n  failing.on((e) => errors.push(e.message));\n  const failed = await failing.saveToStorage(layout);\n  return { saved, loadedRoot: loaded?.root.id, failed, errors };\n}\n";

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

async function run(input: unknown): Promise<unknown> {
  const layout = input as DockLayout;
  const storage = createLayoutStorage({
    adapter: createMemoryAdapter(),
    storageKey: 'demo',
  });
  const saved = await storage.saveToStorage(layout);
  const loaded = await storage.loadFromStorage();
  const errors: string[] = [];
  const failing = createLayoutStorage({
    adapter: {
      read: () => null,
      write: () => {
        throw new Error('quota exceeded');
      },
      remove: () => undefined,
    },
  });
  failing.on((e) => errors.push(e.message));
  const failed = await failing.saveToStorage(layout);
  return { saved, loadedRoot: loaded?.root.id, failed, errors };
}

export default {
  featureId: 'DOCK-A01-F13',
  title: 'Pluggable Storage Adapters and Autosave',
  description:
    'Layouts persist through an adapter with read, write and remove. Any backend can be plugged in; errors are reported, not thrown.',
  expectedBehavior:
    'Run saves to an in-memory adapter and loads it back. A failing adapter reports the error through the error callback and returns false.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLayoutStorage',
      type: '({ adapter, storageKey?, debounceMs? }) => LayoutStorage',
      description:
        'Storage facade with saveToStorage, loadFromStorage, clear and autosave.',
    },
    {
      kind: 'Interface',
      name: 'DockStorageAdapter',
      type: '{ read, write, remove }',
      description: 'Sync or async backend.',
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
