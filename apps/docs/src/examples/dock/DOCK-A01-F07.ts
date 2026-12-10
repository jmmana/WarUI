import type { Example } from '../../lib/examples.js';
import {
  createContentRegistry,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createContentRegistry, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const registry = createContentRegistry<string>();\n  const log: string[] = [];\n  registry.on('paneMount', (e) => log.push(`mount ${e.paneId}`));\n  registry.on('paneUnmount', (e) => log.push(`unmount ${e.paneId}`));\n  registry.registerContent('editor', (p) => `Editor for ${String(p['file'])}`);\n  const value = registry.mount('d1', 'editor', { file: 'main.ts' });\n  registry.unmount('d1');\n  registry.unregisterContent('editor');\n  let error = '';\n  try {\n    registry.mount('d1', 'editor');\n  } catch (cause) {\n    error = (cause as Error).message;\n  }\n  return { value, log, error };\n}\n";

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
  const registry = createContentRegistry<string>();
  const log: string[] = [];
  registry.on('paneMount', (e) => log.push(`mount ${e.paneId}`));
  registry.on('paneUnmount', (e) => log.push(`unmount ${e.paneId}`));
  registry.registerContent('editor', (p) => `Editor for ${String(p['file'])}`);
  const value = registry.mount('d1', 'editor', { file: 'main.ts' });
  registry.unmount('d1');
  registry.unregisterContent('editor');
  let error = '';
  try {
    registry.mount('d1', 'editor');
  } catch (cause) {
    error = (cause as Error).message;
  }
  return { value, log, error };
}

export default {
  featureId: 'DOCK-A01-F07',
  title: 'Framework-Agnostic Content Binding',
  description:
    'Panes refer to content by key. Factories are registered once and resolved at mount time, so the model stays plain JSON.',
  expectedBehavior:
    'Run registers a factory, mounts a pane and unmounts it. The log shows paneMount and paneUnmount events and that an unregistered key is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createContentRegistry',
      type: '(resolver?) => ContentRegistry',
      description: 'Registry that maps content keys to factories.',
    },
    {
      kind: 'Method',
      name: 'registerContent',
      type: '(key, factory) => void',
      description: 'Registers or replaces a factory.',
    },
    {
      kind: 'Method',
      name: 'unregisterContent',
      type: '(key) => boolean',
      description: 'Removes a factory.',
    },
    {
      kind: 'Event',
      name: 'paneMount / paneUnmount',
      type: '{ paneId, contentKey }',
      description: 'Fired around mount and unmount.',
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
