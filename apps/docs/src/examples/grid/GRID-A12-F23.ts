import { rangeToRowIds } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
    const rows = ['a', 'b', 'c', 'd', 'e'];
    const range = { startRow: 1, endRow: 2, startColumn: 0, endColumn: 0 };
    add('Selected ids (original order)', () =>
      rangeToRowIds(range, rows).join(', '),
    );
    add('Ids after reverse sort (same view range)', () =>
      rangeToRowIds(range, [...rows].reverse()).join(', '),
    );
  },
} satisfies Example;
