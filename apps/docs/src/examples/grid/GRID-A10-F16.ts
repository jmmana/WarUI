import { createGridFilterModel } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `const filters = createGridFilterModel(api);
input.oninput = () => filters.setQuickSearch(input.value);`;
const react = `const filters = createGridFilterModel(api);
input.oninput = () => filters.setQuickSearch(input.value);`;

export default {
  featureId: 'GRID-A10-F16',
  title: 'Global quick search',
  description: 'One search box matches every visible column.',
  expectedBehavior:
    'Typing several words keeps rows that contain all of them in any column.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setQuickSearch',
      description: 'Filters by words across visible columns.',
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
    const demo = mountGridDemo(target, { grid });
    const count = demo.output('Search results', '500 rows', 'Result');
    demo.input('Quick search', { type: 'search' }, (text) => {
      filters.setQuickSearch(text);
      count.value = `${grid.getRowCount()} rows`;
    });
  },
} satisfies Example;
