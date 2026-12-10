import type { Example } from '../../lib/examples.js';
import {
  keyboardResize,
  toPhysicalSizes,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { keyboardResize, toPhysicalSizes, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes } = input as { sizes: number[] };\n  return {\n    ltr: toPhysicalSizes(sizes, 'ltr'),\n    rtl: toPhysicalSizes(sizes, 'rtl'),\n    arrowRightLtr: keyboardResize('ArrowRight', false, sizes, 0).sizes,\n    arrowRightRtl: keyboardResize('ArrowRight', false, sizes, 0, { dir: 'rtl' }).sizes,\n  };\n}\n";

const initial: unknown = {
  sizes: [0.3, 0.7],
};

function run(input: unknown): unknown {
  const { sizes } = input as { sizes: number[] };
  return {
    ltr: toPhysicalSizes(sizes, 'ltr'),
    rtl: toPhysicalSizes(sizes, 'rtl'),
    arrowRightLtr: keyboardResize('ArrowRight', false, sizes, 0).sizes,
    arrowRightRtl: keyboardResize('ArrowRight', false, sizes, 0, { dir: 'rtl' })
      .sizes,
  };
}

export default {
  featureId: 'DOCK-A02-F21',
  title: 'Right-to-left layout support',
  description:
    'In right-to-left locales the first pane is on the right and keyboard directions flip.',
  expectedBehavior:
    'Run shows the physical order of sizes for ltr and rtl, and the effect of ArrowRight in each direction.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toPhysicalSizes',
      type: '(sizes, dir, orientation?) => number[]',
      description: 'Left-to-right order of the sizes.',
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
