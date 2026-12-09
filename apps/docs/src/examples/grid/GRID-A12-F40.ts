import { restrictToAxis } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { restrictToAxis } from '@warlockcode/warui-core';\n\nconst end = restrictToAxis(anchor, cell, 'row');";

export default {
  featureId: 'GRID-A12-F40',
  title: 'Restrict range selection to one axis',
  description: 'Lock a drag to a row or a column.',
  expectedBehavior: 'Dragging diagonally ends on the anchor row or column.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'restrictToAxis',
      description: 'Lock a drag to a row or a column.',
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
    for (const axis of ['both', 'row', 'column'] as const)
      add(axis, () =>
        JSON.stringify(
          restrictToAxis(
            { rowIndex: 2, columnIndex: 3 },
            { rowIndex: 7, columnIndex: 9 },
            axis,
          ),
        ),
      );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
