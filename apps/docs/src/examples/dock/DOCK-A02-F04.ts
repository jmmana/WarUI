import type { Example } from '../../lib/examples.js';
import { weightsToSizes, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { weightsToSizes, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { weights } = input as { weights: number[] };\n  const sizes = weightsToSizes(weights);\n  return { sizes, at800: sizes.map((s) => s * 800), at1200: sizes.map((s) => s * 1200) };\n}\n";

const initial: unknown = {
  weights: [1, 3, 2],
};

function run(input: unknown): unknown {
  const { weights } = input as { weights: number[] };
  const sizes = weightsToSizes(weights);
  return {
    sizes,
    at800: sizes.map((s) => s * 800),
    at1200: sizes.map((s) => s * 1200),
  };
}

export default {
  featureId: 'DOCK-A02-F04',
  title: 'Proportional sizing with weights',
  description:
    'Weights such as 1:3 are normalized into fractions that sum to 1 and follow the container size.',
  expectedBehavior:
    'Run turns weights into fractions and shows the pixel sizes for two container widths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'weightsToSizes',
      type: '(weights) => number[]',
      description:
        'Normalizes weights to fractions; all zero gives equal shares.',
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
