import { rangeCellCount } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const out = doc.createElement('pre');
    out.setAttribute('aria-live', 'polite');
    out.style.whiteSpace = 'pre-wrap';
    const bar = doc.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:var(--war-space-sm)';
    const add = (label: string, run: () => string) => {
      const button = doc.createElement('war-button');
      button.textContent = label;
      button.addEventListener(
        'click',
        () => (out.textContent = `${label}: ${run()}`),
      );
      bar.append(button);
    };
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
    target.replaceChildren(bar, out);
  },
} satisfies Example;
