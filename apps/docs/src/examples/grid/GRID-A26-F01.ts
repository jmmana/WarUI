import { createGridRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const registry = createGridRegistry();
const idA = registry.register(gridA);
registry.destroy(idA);`;

export default {
  featureId: 'GRID-A26-F01',
  title: 'Multiple independent grids on one page',
  description:
    'Each grid gets a distinct id, independent state and its own lifecycle.',
  expectedBehavior:
    'Sorting one grid leaves the other unchanged; destroying one leaves the other working; generated DOM ids are unique.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridRegistry',
      description:
        'Instance registry with generated ids, destroy and unique DOM ids.',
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
    const registry = createGridRegistry();
    const idA = registry.register(grid);
    const idB = registry.register(second);
    const ids = demo.output(
      'Registered grids',
      registry.list().join(', '),
      'Registry',
    );
    const state = demo.output('Second grid sort', 'none', 'Registry');
    const dom = demo.output(
      'DOM ids',
      `${registry.uniqueDomId(idA, 'row-1')} / ${registry.uniqueDomId(idB, 'row-1')}`,
      'Registry',
    );
    void dom;
    demo.button('Sort first grid by name', () => {
      grid.setSort([{ columnId: 'name', direction: 'asc' }]);
      state.value = second.getSortModel().length ? 'sorted' : 'unchanged';
    });
    demo.button('Destroy second grid', () => {
      registry.destroy(idB);
      ids.value = registry.list().join(', ');
    });
  },
} satisfies Example;
