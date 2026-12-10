import type { Example } from '../../lib/examples.js';
import {
  type PaneConstraint,
  dragSplitter,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { type PaneConstraint, dragSplitter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes, constraints } = input as { sizes: number[]; constraints: PaneConstraint[] };\n  return { right: dragSplitter(sizes, 0, 0.9, constraints), left: dragSplitter(sizes, 0, -0.9, constraints) };\n}\n";

const initial: unknown = {
  sizes: [0.5, 0.5],
  constraints: [
    {
      min: 0.2,
      max: 0.7,
    },
    {
      min: 0.25,
    },
  ],
};

function run(input: unknown): unknown {
  const { sizes, constraints } = input as {
    sizes: number[];
    constraints: PaneConstraint[];
  };
  return {
    right: dragSplitter(sizes, 0, 0.9, constraints),
    left: dragSplitter(sizes, 0, -0.9, constraints),
  };
}

export default {
  featureId: 'DOCK-A02-F06',
  title: 'Minimum and maximum pane sizes',
  description:
    'Panes can declare min and max fractions; a drag stops when a limit is reached.',
  expectedBehavior:
    'Run tries to drag far past the limits: the result stops at the constraint instead of overshooting.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'PaneConstraint',
      type: '{ min?, max?, fixed?, resizable?, ... }',
      description: 'Per-pane limits in fractions.',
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
