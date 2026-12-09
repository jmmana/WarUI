import type { Example } from '../../lib/examples.js';
import {
  hitTestSplitter,
  splitRects,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { hitTestSplitter, splitRects, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { splitters } = splitRects('horizontal', { x: 0, y: 0, width: 804, height: 300 }, [0.5, 0.5], 4);\n  const probe = (x: number) => ({ x, hit: hitTestSplitter({ x, y: 10 }, splitters, 16) });\n  return { splitter: splitters[0], probes: [394, 400, 405, 410, 420].map(probe) };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const { splitters } = splitRects(
    'horizontal',
    { x: 0, y: 0, width: 804, height: 300 },
    [0.5, 0.5],
    4,
  );
  const probe = (x: number) => ({
    x,
    hit: hitTestSplitter({ x, y: 10 }, splitters, 16),
  });
  return {
    splitter: splitters[0],
    probes: [394, 400, 405, 410, 420].map(probe),
  };
}

export default {
  featureId: 'DOCK-A02-F09',
  title: 'Splitter thickness and extended hit area',
  description:
    'A thin visible splitter can have a larger invisible hit area so it is easy to grab.',
  expectedBehavior:
    'Run hit-tests points near the 4px splitter: points inside the extended 16px hit area still find it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'hitTestSplitter',
      type: '(point, splitters, hitArea, orientation?) => number',
      description: 'Index of the splitter under the point, or -1.',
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
