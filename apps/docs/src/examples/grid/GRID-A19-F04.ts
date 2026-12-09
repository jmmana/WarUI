import { createPagination, mountGridPager } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `const pager = createPagination(api, { pagination: true });
mountGridPager(element, pager, { label: 'People pages' });`;
const react = `const pager = createPagination(api, { pagination: true });
mountGridPager(element, pager, { label: 'People pages' });`;

export default {
  featureId: 'GRID-A19-F04',
  title: 'Accessible pager and announcements',
  description:
    'A named navigation with named buttons announces each page change.',
  expectedBehavior:
    'Next moves one page and the status reads Page 2 of 20, Rows 26\u201350 of 500.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountGridPager',
      description: 'Mounts First, Previous, Next, Last and a live status.',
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
    const pager = createPagination(grid, { pagination: true });
    const demo = mountGridDemo(target, { grid });
    const view = mountGridPager(demo.box('Pager'), pager, {
      label: 'People pages',
    });
    grid.subscribe((s) => s.version, view.refresh);
  },
} satisfies Example;
