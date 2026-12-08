import {
  createMemoryStorageAdapter,
  createViews,
  mountViewSwitcher,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  createDemoBridges,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `mountViewSwitcher(container, views, kit, { labels: { button: "Views" } });`;

export default {
  featureId: 'GRID-A21-F19',
  title: 'Saved view switcher UI',
  description:
    'A menu button lists the views with keyboard navigation, type-ahead and a modified marker.',
  expectedBehavior:
    'Arrow keys move through the views, Enter applies one, and changing the grid adds a modified marker.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountViewSwitcher',
      description: 'Menu-button view switcher with localisable labels.',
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
    const grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    const kitBridges = createDemoBridges();
    void kitBridges;
    const kit = createDemoKit(grid, holder, { bridges: kitBridges.bridges });
    void kit;
    const views = createViews({ kit, adapter: createMemoryStorageAdapter() });
    const host = demo.box('View switcher');
    void (async () => {
      grid.setSort([{ columnId: 'name', direction: 'asc' }]);
      await views.create('By name', { include: ['sort'] });
      grid.setSort([{ columnId: 'age', direction: 'desc' }]);
      await views.create('By age', { include: ['sort'] });
      const switcher = mountViewSwitcher(host, views, kit, {
        askName: () => `View ${views.list().length + 1}`,
      });
      grid.on('sortChanged', () => switcher.refresh());
    })();
  },
} satisfies Example;
