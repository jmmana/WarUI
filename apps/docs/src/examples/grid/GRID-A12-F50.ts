import { highlightedHeaders } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { highlightedHeaders } from '@warlockcode/warui-core';\n\nconst { rows, columns } = highlightedHeaders(ranges);";

export default {
  featureId: 'GRID-A12-F50',
  title: 'Highlight headers of selected cells',
  description: 'Headers of selected rows and columns light up.',
  expectedBehavior:
    'Row and column indexes covered by the selection are listed.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'highlightedHeaders',
      description: 'Headers of selected rows and columns light up.',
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
    add('Two ranges', () =>
      JSON.stringify(
        highlightedHeaders([
          { startRow: 1, endRow: 2, startColumn: 0, endColumn: 0 },
          { startRow: 4, endRow: 4, startColumn: 2, endColumn: 3 },
        ]),
      ),
    );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
