import type { Example } from '../../lib/examples.js';
import { reconcileBounds, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { reconcileBounds, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const viewport = { width: 1000, height: 700 };\n  return {\n    clamp: reconcileBounds(layout, viewport),\n    cascade: reconcileBounds(layout, viewport, { boundsStrategy: 'cascade' }),\n    none: reconcileBounds(layout, viewport, { boundsStrategy: 'none' }).adjusted,\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'tabs',
    id: 'g',
    activePaneId: null,
    panes: [],
  },
  floating: [
    {
      id: 'w1',
      zIndex: 1,
      bounds: {
        x: 4000,
        y: 3000,
        width: 2400,
        height: 500,
      },
      root: {
        type: 'tabs',
        id: 'w1g',
        activePaneId: 'p',
        panes: [
          {
            id: 'p',
            kind: 'tool',
          },
        ],
      },
    },
  ],
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const viewport = { width: 1000, height: 700 };
  return {
    clamp: reconcileBounds(layout, viewport),
    cascade: reconcileBounds(layout, viewport, { boundsStrategy: 'cascade' }),
    none: reconcileBounds(layout, viewport, { boundsStrategy: 'none' })
      .adjusted,
  };
}

export default {
  featureId: 'DOCK-A01-F21',
  title: 'Floating Window Bounds Reconciliation on Restore',
  description:
    'Saved floating bounds are adjusted to the current viewport by clamping, scaling or cascading.',
  expectedBehavior:
    'Run reconciles a window saved far off-screen into a 1000x700 viewport; the adjusted list names the moved windows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'reconcileBounds',
      type: '(layout, viewport, options?) => { layout, adjusted }',
      description: 'Adjusts floating bounds to the viewport.',
    },
    {
      kind: 'Option',
      name: 'boundsStrategy',
      type: "'clamp' | 'scale' | 'cascade' | 'none'",
      description: 'How to adjust.',
    },
    {
      kind: 'Option',
      name: 'minVisiblePx',
      type: 'number',
      description: 'Minimum visible pixels of a window.',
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
