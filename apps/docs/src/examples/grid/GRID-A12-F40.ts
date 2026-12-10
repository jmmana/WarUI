import { restrictToAxis } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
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
  },
} satisfies Example;
