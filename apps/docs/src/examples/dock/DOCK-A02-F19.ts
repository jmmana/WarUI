import type { Example } from '../../lib/examples.js';
import { sizeFrames, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { sizeFrames, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { from, to } = input as { from: number[]; to: number[] };\n  const frames = sizeFrames(from, to, { duration: 120, fps: 50, easing: 'easeOut' });\n  return { count: frames.length, frames, reducedMotion: sizeFrames(from, to, { reducedMotion: true }) };\n}\n";

const initial: unknown = {
  from: [0.5, 0.5],
  to: [0.2, 0.8],
};

function run(input: unknown): unknown {
  const { from, to } = input as { from: number[]; to: number[] };
  const frames = sizeFrames(from, to, {
    duration: 120,
    fps: 50,
    easing: 'easeOut',
  });
  return {
    count: frames.length,
    frames,
    reducedMotion: sizeFrames(from, to, { reducedMotion: true }),
  };
}

export default {
  featureId: 'DOCK-A02-F19',
  title: 'Programmatic sizing API with optional animation',
  description:
    'Sizes can be changed from code, animated over a duration with an easing, and skipped for reduced motion.',
  expectedBehavior:
    'Run produces the animation frames from the current to the target sizes; with reduced motion there is a single frame.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'sizeFrames',
      type: '(from, to, options?) => number[][]',
      description: 'Options: duration, fps, easing, reducedMotion.',
    },
    {
      kind: 'Function',
      name: 'interpolateSizes',
      type: '(from, to, t, easing?) => number[]',
      description: 'One interpolation step.',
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
