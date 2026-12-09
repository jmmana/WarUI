import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.getState({ include: ["sort", "filter"] });`;

export default {
  featureId: 'GRID-A21-F03',
  title: 'Sort and filter state',
  description:
    'Sort entries and the filter model are stored as data and restored with warnings for unknown columns.',
  expectedBehavior:
    'Sorting the grid and typing a filter update the raw state; a filter on an unknown column is dropped and reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getState',
      description:
        'Includes sort and the filter model; quick filter text only when includeQuickFilter is true.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    let grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    let kit = createDemoKit(grid, holder);
    const remount = () => {
      kit.dispose();
      grid = createStateGrid();
      demo.setGrid(grid);
      holder.model = {};
      holder.quick = '';
      kit = createDemoKit(grid, holder);
    };
    void remount;
    const raw = demo.code('Raw sort and filter state');
    const result = demo.output('Filter restore result', '', 'Filter');
    const show = () => {
      raw.textContent = JSON.stringify(
        kit.getState({ include: ['sort', 'filter'] }),
        null,
        1,
      );
    };
    grid.on('sortChanged', show);
    demo.input('Quick filter', { type: 'search' }, (t) => {
      holder.quick = t;
      show();
    });
    demo.button('Add age filter', () => {
      holder.model = { age: { op: 'gt', value: 30 } };
      show();
    });
    demo.button('Restore filter on unknown column', () => {
      const r = kit.setState(
        { filter: { model: { ghost: 1 } } },
        { include: ['filter'] },
      );
      result.value = r.issues.map((i) => i.code).join(',');
      show();
    });
    show();
  },
} satisfies Example;
