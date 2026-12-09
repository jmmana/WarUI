import { subtractRange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { subtractRange } from '@warlockcode/warui-core';\n\nconst rest = subtractRange(ranges, cut);";

export default {
  featureId: 'GRID-A12-F43',
  title: 'Subtractive range selection',
  description: 'Remove a block from the selection.',
  expectedBehavior:
    'The remaining selection is split into rectangles without the removed block.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'subtractRange',
      description: 'Remove a block from the selection.',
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
    add('Cut 2x2 from 5x5', () =>
      JSON.stringify(
        subtractRange(
          [{ startRow: 0, endRow: 4, startColumn: 0, endColumn: 4 }],
          { startRow: 1, endRow: 2, startColumn: 1, endColumn: 2 },
        ),
      ),
    );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
