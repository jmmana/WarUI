import type { Example } from '../../lib/examples.js';
import { splitRects, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { splitRects, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes } = input as { sizes: number[] };\n  return {\n    vertical: splitRects('vertical', { x: 0, y: 0, width: 600, height: 408 }, sizes, 8),\n    horizontal: splitRects('horizontal', { x: 0, y: 0, width: 608, height: 400 }, sizes, 8),\n  };\n}\n";

const initial: unknown = {
  sizes: [0.25, 0.75],
};

function run(input: unknown): unknown {
  const { sizes } = input as { sizes: number[] };
  return {
    vertical: splitRects(
      'vertical',
      { x: 0, y: 0, width: 600, height: 408 },
      sizes,
      8,
    ),
    horizontal: splitRects(
      'horizontal',
      { x: 0, y: 0, width: 608, height: 400 },
      sizes,
      8,
    ),
  };
}

export default {
  featureId: 'DOCK-A02-F02',
  title: 'Vertical split orientation',
  description:
    'A vertical split stacks panes top to bottom; the same model and splitter logic apply.',
  expectedBehavior:
    'Run shows pane and splitter rectangles for a vertical split of a 400px tall container with 8px splitters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'splitRects',
      type: '(orientation, rect, sizes, thickness?) => { panes, splitters }',
      description: 'Rectangles of panes and splitters inside a container.',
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
