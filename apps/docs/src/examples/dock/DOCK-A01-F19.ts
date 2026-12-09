import type { Example } from '../../lib/examples.js';
import { handleMissingContent, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { handleMissingContent, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const available = (key: string) => key === 'terminal';\n  return {\n    placeholder: handleMissingContent(layout, available),\n    remove: handleMissingContent(layout, available, { missingContent: 'remove' }),\n    callback: handleMissingContent(layout, available, {\n      missingContent: 'callback',\n      resolveMissing: (pane) => ({ ...pane, title: `${String(pane.title)} (unavailable)` }),\n    }),\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'tabs',
    id: 'g',
    activePaneId: 'a',
    panes: [
      {
        id: 'a',
        kind: 'tool',
        title: 'Plugin',
        contentKey: 'plugin.gone',
      },
      {
        id: 'b',
        kind: 'tool',
        title: 'Terminal',
        contentKey: 'terminal',
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const available = (key: string) => key === 'terminal';
  return {
    placeholder: handleMissingContent(layout, available),
    remove: handleMissingContent(layout, available, {
      missingContent: 'remove',
    }),
    callback: handleMissingContent(layout, available, {
      missingContent: 'callback',
      resolveMissing: (pane) => ({
        ...pane,
        title: `${String(pane.title)} (unavailable)`,
      }),
    }),
  };
}

export default {
  featureId: 'DOCK-A01-F19',
  title: 'Unknown or Missing Content Handling on Restore',
  description:
    'Panes whose content key is not available are replaced by placeholders, removed, or resolved by a callback.',
  expectedBehavior:
    'Run marks the pane with an unknown content key as placeholder, then removes it, then replaces it through the callback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'handleMissingContent',
      type: '(layout, contentAvailable, options?) => { layout, report }',
      description: 'Applies the chosen strategy and reports what happened.',
    },
    {
      kind: 'Option',
      name: 'missingContent',
      type: "'placeholder' | 'remove' | 'callback'",
      description: 'Strategy for unavailable content.',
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
