import { createSyncGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const sync = createSyncGroups();
const a = sync.joinSyncGroup(gridA, "orders", { gridId: "a" });
a.leave();`;

export default {
  featureId: 'GRID-A26-F04',
  title: 'Grid sync groups',
  description:
    'Grids that join the same named group are linked, aspect by aspect, and can leave without losing state.',
  expectedBehavior:
    'Selecting a row in the first grid selects it in the second while both are in the group; after leaving, they are independent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSyncGroups',
      description: 'Named sync groups with join, leave and per-aspect options.',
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
    const sync = createSyncGroups();
    const members = demo.output('Group members', '', 'Sync group');
    const peer = demo.output('Second grid selection', '0', 'Sync group');
    sync.onSyncEvent(() => {
      members.value = sync.members('orders').join(', ') || 'none';
    });
    const joinA = sync.joinSyncGroup(grid, 'orders', { gridId: 'first' });
    const joinB = sync.joinSyncGroup(second, 'orders', { gridId: 'second' });
    void joinA;
    const show = () => {
      peer.value = String(second.getSelectedCount());
    };
    grid.on('selectionChanged', () => queueMicrotask(show));
    demo.button('Select row 5 in first grid', () => {
      grid.setSelection(['5']);
      show();
    });
    demo.button('Second grid leaves the group', () => {
      joinB.leave();
    });
    demo.button('Select row 9 in first grid', () => {
      grid.setSelection(['9']);
      show();
    });
  },
} satisfies Example;
