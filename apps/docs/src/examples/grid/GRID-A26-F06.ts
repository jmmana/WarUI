import { createSyncGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `sync.joinSyncGroup(a, "g", { gridId: "a", selectionKeyMap: (id) => [id, String(Number(id) + 1)] });`;

export default {
  featureId: 'GRID-A26-F06',
  title: 'Cross-grid selection synchronization',
  description:
    'Selection propagates with a key map (one-to-many allowed), a direction and no infinite loop.',
  expectedBehavior:
    'Selecting one row in the first grid selects two mapped rows in the second; propagated changes are marked source sync.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSyncGroups',
      description:
        'Selection sync with selectionKeyMap and selectionSyncDirection.',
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
    const peer = demo.output('Second grid selected ids', '', 'Selection sync');
    const sources = demo.log('Selection sync log');
    let direction: 'both' | 'send' | 'receive' = 'both';
    const mk = (g: typeof grid, id: string) =>
      sync.joinSyncGroup(g, 'sel', {
        gridId: id,
        selectionKeyMap: (rowId, target) =>
          target === 'second'
            ? [rowId, String(Number(rowId) + 1)]
            : [rowId.replace(/\d+/, (n) => String(Number(n)))],
        selectionSyncDirection: direction,
      });
    mk(grid, 'first');
    mk(second, 'second');
    sync.onSyncEvent((e) => {
      if (e.type === 'selectionChanged') {
        sources.add(`${e.gridId} ${e.source} ${e.rowIds.length}`);
        if (e.gridId === 'second') peer.value = e.rowIds.join(',');
      }
    });
    demo.select(
      'Direction',
      [
        ['both', 'Two-way'],
        ['send', 'Send only'],
        ['receive', 'Receive only'],
      ],
      (v) => {
        direction = v as typeof direction;
      },
    );
    demo.button('Select row 10 in first grid', () => {
      grid.setSelection(['10']);
    });
  },
} satisfies Example;
