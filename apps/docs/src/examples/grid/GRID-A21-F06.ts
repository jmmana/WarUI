import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.getState({ include: ["selection", "expansion"] });`;

export default {
  featureId: 'GRID-A21-F06',
  title: 'Selection and expansion state',
  description:
    'Selection is stored as some ids or all-except, and stale ids are counted in the restore report.',
  expectedBehavior:
    'Selecting rows shows mode some; selecting all and deselecting one shows mode all with an except list; stale ids are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getState',
      description: 'Stores selection as {mode:some,ids} or {mode:all,except}.',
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
    const raw = demo.code('Selection state');
    const result = demo.output('Selection restore result', '', 'Selection');
    const show = () => {
      raw.textContent = JSON.stringify(
        kit.getState({ include: ['selection', 'expansion'] }),
        null,
        1,
      );
    };
    demo.button('Select first three', () => {
      grid.deselectAll?.();
      grid.selectRows(['1', '2', '3']);
      show();
    });
    demo.button('Select all except one', () => {
      grid.selectAll();
      grid.deselectRows(['4']);
      show();
    });
    demo.button('Restore with stale id', () => {
      const r = kit.validateState({
        ...kit.getState(),
        selection: { mode: 'some', ids: ['1', 'gone'] },
      });
      result.value = `${r.staleIds} stale`;
    });
    show();
  },
} satisfies Example;
