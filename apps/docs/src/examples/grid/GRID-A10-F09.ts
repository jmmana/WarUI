import { createGridFilterModel } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `const filters = createGridFilterModel(api);
const values = filters.getDistinctValues('gender');
filters.setColumn('gender', { type: 'set', values: ['female'] });`;
const react = `const filters = createGridFilterModel(api);
const values = filters.getDistinctValues('gender');
filters.setColumn('gender', { type: 'set', values: ['female'] });`;

export default {
  featureId: 'GRID-A10-F09',
  title: 'Set filter with distinct-value checkboxes',
  description: 'A column is filtered by ticking its distinct values.',
  expectedBehavior:
    'Unticking a value hides its rows; ticking it again brings them back.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getDistinctValues',
      description: 'Sorted distinct values of a column.',
    },
    {
      kind: 'Method',
      name: 'setColumn',
      description: 'Applies { type: "set", values }.',
    },
  ],
  sources: {
    html: source,
    react,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const filters = createGridFilterModel(grid);
    const demo = mountGridDemo(target, { grid, editable: [] });
    const count = demo.output('Matching rows', '500', 'Result');
    const checked = new Set(filters.getDistinctValues('gender'));
    for (const value of [...checked])
      demo.toggle(`Show ${value}`, true, (on) => {
        if (on) checked.add(value);
        else checked.delete(value);
        filters.setColumn('gender', { type: 'set', values: [...checked] });
        count.value = String(grid.getRowCount());
      });
  },
} satisfies Example;
