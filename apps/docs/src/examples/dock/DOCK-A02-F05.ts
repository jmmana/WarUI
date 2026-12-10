import type { Example } from '../../lib/examples.js';
import {
  type SizeSpec,
  resolveSizes,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { type SizeSpec, resolveSizes, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const specs = input as SizeSpec[];\n  return { at1000: resolveSizes(specs, 1000), at600: resolveSizes(specs, 600) };\n}\n";

const initial: unknown = [
  {
    value: 240,
    unit: 'px',
  },
  {
    value: 1,
    unit: 'fr',
  },
  {
    value: 2,
    unit: 'fr',
  },
];

function run(input: unknown): unknown {
  const specs = input as SizeSpec[];
  return { at1000: resolveSizes(specs, 1000), at600: resolveSizes(specs, 600) };
}

export default {
  featureId: 'DOCK-A02-F05',
  title: 'Pixel and mixed pixel/proportional sizing',
  description:
    'A pane can have a fixed pixel size while others share the remaining space proportionally.',
  expectedBehavior:
    'Run resolves a pixel sidebar, two proportional panes and shows how the result changes with container width.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveSizes',
      type: '(specs, available) => number[]',
      description:
        'Pixel results; px children are fixed, fr children share the rest.',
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
