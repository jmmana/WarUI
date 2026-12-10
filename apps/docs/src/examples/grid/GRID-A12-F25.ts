import { rangeCellCount } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { rangeCellCount } from '@warlockcode/warui-core';\n\nconst count = rangeCellCount(range);";

export default {
  featureId: 'GRID-A12-F25',
  title: 'Large-range performance',
  description: 'Counting a range never visits its cells.',
  expectedBehavior: 'One million rows by one hundred columns count instantly.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'rangeCellCount',
      description: 'Counting a range never visits its cells.',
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
    add('Cells in 1,000,000 x 100', () => {
      const t0 = performance.now();
      const n = rangeCellCount({
        startRow: 0,
        endRow: 999999,
        startColumn: 0,
        endColumn: 99,
      });
      return `${n.toLocaleString('en-US')} cells in ${(performance.now() - t0).toFixed(2)} ms`;
    });
  },
} satisfies Example;
