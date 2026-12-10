import type { Example } from '../../lib/examples.js';
import { validateDockLayout, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { validateDockLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  return {\n    strict: validateDockLayout(layout),\n    lenient: validateDockLayout(layout, { mode: 'lenient' }).valid,\n    custom: validateDockLayout(layout, {\n      customValidators: [\n        () => [{ code: 'no-docs', path: 'root', message: 'No document area', severity: 'warning' }],\n      ],\n    }).warnings.map((w) => w.code),\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'r',
    sizes: [0.5, 0.5],
    children: [
      {
        type: 'tabs',
        id: 't',
        activePaneId: 'zz',
        panes: [
          {
            id: 'a',
            kind: 'tool',
          },
          {
            id: 'a',
            kind: 'tool',
          },
        ],
      },
      {
        type: 'wat',
        id: 't',
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  return {
    strict: validateDockLayout(layout),
    lenient: validateDockLayout(layout, { mode: 'lenient' }).valid,
    custom: validateDockLayout(layout, {
      customValidators: [
        () => [
          {
            code: 'no-docs',
            path: 'root',
            message: 'No document area',
            severity: 'warning',
          },
        ],
      ],
    }).warnings.map((w) => w.code),
  };
}

export default {
  featureId: 'DOCK-A01-F15',
  title: 'Layout Validation with Structured Reports',
  description:
    'validateDockLayout returns errors and warnings with codes and paths instead of throwing.',
  expectedBehavior:
    'Run validates a deliberately broken layout: duplicate ids, unknown type, bad active pane. Lenient mode demotes errors to warnings.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateDockLayout',
      type: '(snapshot, options?) => DockValidationReport',
      description: 'Report with valid, errors and warnings.',
    },
    {
      kind: 'Type',
      name: 'DockValidationIssue',
      type: '{ code, path, message, severity }',
      description: 'One finding.',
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
