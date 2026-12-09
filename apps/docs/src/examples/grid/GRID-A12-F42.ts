import { upsertRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { upsertRows } from '@warlockcode/warui-core';\n\nconst result = upsertRows(rows, pasted, 'id');";

export default {
  featureId: 'GRID-A12-F42',
  title: 'Paste as new rows or upsert',
  description: 'Pasted records update matching ids and add the rest.',
  expectedBehavior: 'The result reports updated and added counts.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'upsertRows',
      description: 'Pasted records update matching ids and add the rest.',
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
    add('Paste ids 2 and 9', () => {
      const out = upsertRows(
        [
          { id: 1, n: 'a' },
          { id: 2, n: 'b' },
        ],
        [
          { id: 2, n: 'B' },
          { id: 9, n: 'new' },
        ],
        'id',
      );
      return JSON.stringify(out);
    });
    target.replaceChildren(bar, out);
  },
} satisfies Example;
