import type { Example } from '../../lib/examples.js';
import { saveLayout, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { saveLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  return {\n    full: saveLayout(layout, { appVersion: '1.0.0' }),\n    trimmed: saveLayout(layout, { includeHidden: false, includePaneState: false, includeFloating: false }),\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'tabs',
    id: 'g',
    activePaneId: 'a',
    panes: [
      {
        id: 'a',
        kind: 'tool',
        title: 'A',
        paneState: {
          scroll: 120,
        },
      },
      {
        id: 'h',
        kind: 'tool',
        title: 'Hidden',
        hidden: true,
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  return {
    full: saveLayout(layout, { appVersion: '1.0.0' }),
    trimmed: saveLayout(layout, {
      includeHidden: false,
      includePaneState: false,
      includeFloating: false,
    }),
  };
}

export default {
  featureId: 'DOCK-A01-F09',
  title: 'Save Full Layout',
  description:
    'saveLayout returns a versioned snapshot, optionally excluding floating windows, hidden panes or per-pane state.',
  expectedBehavior:
    'Run shows the full snapshot and a trimmed one without hidden panes and pane state. Both carry schemaVersion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'saveLayout',
      type: '(layout, options?) => LayoutSnapshot',
      description: 'Deep copy with schemaVersion and optional appVersion.',
    },
    {
      kind: 'Option',
      name: 'includeFloating / includeHidden / includePaneState',
      type: 'boolean',
      description: 'Exclude parts of the layout from the snapshot.',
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
