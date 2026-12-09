import { splitWritableColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { splitWritableColumns } from '@warlockcode/warui-core';\n\nconst { writable, refused } = splitWritableColumns(range, (c) => c !== 1);";

export default {
  featureId: 'GRID-A12-F24',
  title: 'Read-only and permission-aware range operations',
  description: 'Writes skip columns that are read only.',
  expectedBehavior: 'Writable columns are listed apart from refused ones.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'splitWritableColumns',
      description: 'Writes skip columns that are read only.',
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
    add('Columns 0-3, column 1 read only', () =>
      JSON.stringify(
        splitWritableColumns(
          { startRow: 0, endRow: 0, startColumn: 0, endColumn: 3 },
          (c) => c !== 1,
        ),
      ),
    );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
