import { autoScrollStep } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { autoScrollStep } from '@warlockcode/warui-core';\n\nconst step = autoScrollStep(distance, { zone: 40, maxSpeed: 24, curve: 2 });";

export default {
  featureId: 'GRID-A12-F41',
  title: 'Tunable auto-scroll during drag selection',
  description: 'Scroll speed grows near the edge, and you set the curve.',
  expectedBehavior:
    'Speed is zero away from the edge and rises as the pointer nears it.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'autoScrollStep',
      description: 'Scroll speed grows near the edge, and you set the curve.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
    for (const d of [60, 30, 15, 0])
      add(
        `${d}px from edge`,
        () => `${autoScrollStep(d, { curve: 2 })} px per frame`,
      );
  },
} satisfies Example;
