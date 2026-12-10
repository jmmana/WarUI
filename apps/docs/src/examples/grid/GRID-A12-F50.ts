import { highlightedHeaders } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
    add('Two ranges', () =>
      JSON.stringify(
        highlightedHeaders([
          { startRow: 1, endRow: 2, startColumn: 0, endColumn: 0 },
          { startRow: 4, endRow: 4, startColumn: 2, endColumn: 3 },
        ]),
      ),
    );
  },
} satisfies Example;
