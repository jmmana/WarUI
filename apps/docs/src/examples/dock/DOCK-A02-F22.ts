import type { Example } from '../../lib/examples.js';
import {
  shouldStartResize,
  splitterHitSize,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { shouldStartResize, splitterHitSize, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const cases = [\n    { pointerType: 'mouse', heldMs: 0 },\n    { pointerType: 'pen', heldMs: 0 },\n    { pointerType: 'touch', heldMs: 100, touchActivation: 'longPress' },\n    { pointerType: 'touch', heldMs: 500, touchActivation: 'longPress' },\n    { pointerType: 'touch', heldMs: 0, touchActivation: 'immediate' },\n  ] as const;\n  return cases.map((c) => ({ ...c, starts: shouldStartResize(c), hitSize: splitterHitSize(c.pointerType) }));\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const cases = [
    { pointerType: 'mouse', heldMs: 0 },
    { pointerType: 'pen', heldMs: 0 },
    { pointerType: 'touch', heldMs: 100, touchActivation: 'longPress' },
    { pointerType: 'touch', heldMs: 500, touchActivation: 'longPress' },
    { pointerType: 'touch', heldMs: 0, touchActivation: 'immediate' },
  ] as const;
  return cases.map((c) => ({
    ...c,
    starts: shouldStartResize(c),
    hitSize: splitterHitSize(c.pointerType),
  }));
}

export default {
  featureId: 'DOCK-A02-F22',
  title: 'Touch and pen resizing',
  description:
    'Touch gets a larger hit area and can require a long press so scrolling is not hijacked.',
  expectedBehavior:
    'Run decides whether a resize starts for mouse, pen and touch with immediate or long-press activation.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'shouldStartResize',
      type: '(input) => boolean',
      description: 'Applies touchActivation and longPressDelay.',
    },
    {
      kind: 'Function',
      name: 'splitterHitSize',
      type: '(pointerType, options?) => number',
      description: 'Touch hit areas are at least touchHitAreaSize.',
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
