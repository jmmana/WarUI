import { upsertRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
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
  },
} satisfies Example;
