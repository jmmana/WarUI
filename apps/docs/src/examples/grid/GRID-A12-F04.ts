import { headerRange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    for (const [kind, i] of [
      ['column', 2],
      ['row', 5],
      ['all', 0],
    ] as const)
      add(kind, () => JSON.stringify(headerRange(kind, i, 100, 6)));
    target.replaceChildren(bar, out);
  },
} satisfies Example;
