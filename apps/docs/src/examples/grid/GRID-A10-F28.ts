import { createIncrementalSearch } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "const big = Array.from({ length: 100000 }, (_, i) => ({ ...filterRows[i % filterRows.length]!, id: i + 1 }));\nconst search = createIncrementalSearch(big, (r) => `${r.product} ${r.category} ${r.id}`);\nlet shown = big;\nconst { demo, redraw } = mountFilterDemo(target, {}, { getRows: () => shown }, big);\nconst timing = demo.output('Timing', 'Type to search 100,000 rows');\ndemo.input('Search', { type: 'search' }, (text) => {\n  const result = search(text);\n  shown = [...result.rows];\n  redraw();\n  timing.textContent = `scanned ${result.scanned}, matched ${shown.length}, ${result.ms.toFixed(1)} ms`;\n});";

export default {
  featureId: 'GRID-A10-F28',
  title: 'Large-dataset filter performance and responsiveness',
  description:
    'Folded text is cached once and a search that extends the previous one only scans the previous result. Timings are measured, not promised.',
  expectedBehavior: 'Each extra character scans fewer of the 100,000 rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalSearch',
      description:
        'Narrows the previous result and reports rows scanned and time.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const big = Array.from({ length: 100000 }, (_, i) => ({
      ...filterRows[i % filterRows.length]!,
      id: i + 1,
    }));
    const search = createIncrementalSearch(
      big,
      (r) => `${r.product} ${r.category} ${r.id}`,
    );
    let shown = big;
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      { getRows: () => shown },
      big,
    );
    const timing = demo.output('Timing', 'Type to search 100,000 rows');
    demo.input('Search', { type: 'search' }, (text) => {
      const result = search(text);
      shown = [...result.rows];
      redraw();
      timing.textContent = `scanned ${result.scanned}, matched ${shown.length}, ${result.ms.toFixed(1)} ms`;
    });
  },
} satisfies Example;
