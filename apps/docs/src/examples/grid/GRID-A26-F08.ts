import { linkTo } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const link = linkTo(master, detail, { linkResolver: async (ids, signal) => fetchDetail(ids, signal) });
link.retry();`;

export default {
  featureId: 'GRID-A26-F08',
  title: 'Linked master and detail grids',
  description:
    'The detail grid follows the master selection; only the latest result is shown; errors offer a retry.',
  expectedBehavior:
    'Selecting a row loads detail rows; selecting another aborts the first request; an error shows a retry that works.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'linkTo',
      description:
        'Master selection drives the detail grid with abortable resolvers.',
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
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500);
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    const state = demo.output('Detail state', 'empty', 'Master detail');
    const empty = demo.output('Empty template', '', 'Master detail');
    let fail = false;
    const detail = createPeopleGrid(0);
    mountGridView(demo.box('Detail grid'), detail, {
      label: 'Detail grid',
      height: 160,
    });
    const link = linkTo(grid, detail, {
      emptyDetailTemplate: 'Select a row to see its orders',
      onStateChange: (s) => {
        state.value = s;
        empty.value = s === 'empty' ? link.getEmptyTemplate() : '';
      },
      linkResolver: async (ids, signal) => {
        await new Promise((r) => setTimeout(r, ids[0] === '1' ? 300 : 30));
        if (signal.aborted) return [];
        if (fail) throw new Error('resolver failed');
        return createPeopleGrid(3)
          .getVisibleRows()
          .map((row, i) => ({ ...row, id: Number(`${ids[0]}${i}`) }));
      },
    });
    empty.value = link.getEmptyTemplate();
    demo.toggle('Resolver fails', false, (on) => {
      fail = on;
    });
    demo.button('Select slow row 1', () => {
      grid.setSelection(['1']);
    });
    demo.button('Select fast row 2', () => {
      grid.setSelection(['2']);
    });
    demo.button('Clear selection', () => {
      grid.setSelection([]);
    });
    demo.button('Retry detail', () => {
      link.retry();
    });
  },
} satisfies Example;
