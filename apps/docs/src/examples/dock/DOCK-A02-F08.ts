import type { Example } from '../../lib/examples.js';
import {
  distributeContainerResize,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { distributeContainerResize, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { pixels } = input as { pixels: number[] };\n  return {\n    proportional: distributeContainerResize(pixels, 120),\n    first: distributeContainerResize(pixels, 120, { policy: 'first' }),\n    last: distributeContainerResize(pixels, 120, { policy: 'last' }),\n    priority: distributeContainerResize(pixels, 120, { policy: 'priority', priorities: [0, 1, 0] }),\n    shrink: distributeContainerResize(pixels, -500, { min: [50, 50, 50] }),\n  };\n}\n";

const initial: unknown = {
  pixels: [200, 400, 200],
};

function run(input: unknown): unknown {
  const { pixels } = input as { pixels: number[] };
  return {
    proportional: distributeContainerResize(pixels, 120),
    first: distributeContainerResize(pixels, 120, { policy: 'first' }),
    last: distributeContainerResize(pixels, 120, { policy: 'last' }),
    priority: distributeContainerResize(pixels, 120, {
      policy: 'priority',
      priorities: [0, 1, 0],
    }),
    shrink: distributeContainerResize(pixels, -500, { min: [50, 50, 50] }),
  };
}

export default {
  featureId: 'DOCK-A02-F08',
  title: 'Container-resize space distribution policy',
  description:
    'When the container grows or shrinks the policy decides which panes absorb the change.',
  expectedBehavior:
    'Run applies a +120px change with each policy: proportional, first, last, and by priority.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'distributeContainerResize',
      type: '(pixels, delta, options?) => number[]',
      description: 'Policies: proportional, first, last, priority.',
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
