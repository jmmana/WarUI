import { headerRange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { headerRange } from '@warlockcode/warui-core';\n\nconst ranges = [headerRange(kind, 2, 100, 6)];";

export default {
  featureId: 'GRID-A12-F04',
  title: 'Header and select-all range selection',
  description: 'Clicking a header selects a whole column or row.',
  expectedBehavior:
    'Each button selects a full column, a full row or everything, and shows the range.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'headerRange',
      description: 'Clicking a header selects a whole column or row.',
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
    for (const [kind, i] of [
      ['column', 2],
      ['row', 5],
      ['all', 0],
    ] as const)
      add(kind, () => JSON.stringify(headerRange(kind, i, 100, 6)));
  },
} satisfies Example;
