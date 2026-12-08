import { createSortAnnouncer } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `header.setAttribute('aria-sort', api.getAriaSort('name'));
createSortAnnouncer(api, element);`;
const react = `header.setAttribute('aria-sort', api.getAriaSort('name'));
createSortAnnouncer(api, element);`;

export default {
  featureId: 'GRID-A23-F08',
  title: 'Sortable headers with aria-sort and sort announcements',
  description:
    'Sorted headers carry aria-sort and changes are announced politely.',
  expectedBehavior:
    'Sorting Name sets aria-sort="ascending" and announces Sorted by Name, ascending.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getAriaSort',
      description: 'Value for the header aria-sort.',
    },
    {
      kind: 'Function',
      name: 'createSortAnnouncer',
      description: 'Adds the live region.',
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
    const demo = mountGridDemo(target, { grid });
    createSortAnnouncer(grid, demo.box('Announcements'));
    demo.button('Sort by name', () => grid.toggleSort('name'));
  },
} satisfies Example;
