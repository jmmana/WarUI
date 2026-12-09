import { rangeToRowIds } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { rangeToRowIds } from '@warlockcode/warui-core';\n\nconst ids = rangeToRowIds(range, displayedIds);";

export default {
  featureId: 'GRID-A12-F23',
  title: 'Range operations on sorted, filtered and grouped data',
  description:
    'A range maps to row ids, so sorting keeps it on the same records.',
  expectedBehavior: 'After sorting, the same rows are still the ones selected.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'rangeToRowIds',
      description:
        'A range maps to row ids, so sorting keeps it on the same records.',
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
    const rows = ['a', 'b', 'c', 'd', 'e'];
    const range = { startRow: 1, endRow: 2, startColumn: 0, endColumn: 0 };
    add('Selected ids (original order)', () =>
      rangeToRowIds(range, rows).join(', '),
    );
    add('Ids after reverse sort (same view range)', () =>
      rangeToRowIds(range, [...rows].reverse()).join(', '),
    );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
