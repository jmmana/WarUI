import { autoScrollStep } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    for (const d of [60, 30, 15, 0])
      add(
        `${d}px from edge`,
        () => `${autoScrollStep(d, { curve: 2 })} px per frame`,
      );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
