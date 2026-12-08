import { createSyncGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `sync.joinSyncGroup(grid, "g", { gridId: "a", scrollSyncMode: "rowKey", getRowIds });`;

export default {
  featureId: 'GRID-A26-F05',
  title: 'Cross-grid scroll synchronization',
  description:
    'Peers follow the anchor row; a missing key aligns to the nearest following key.',
  expectedBehavior:
    'Scrolling the first grid brings the peer to the same row; the peer lacks one row and lands on the next present row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSyncGroups',
      description: 'Scroll sync through the shared viewport anchor.',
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
    const grid = createPeopleGrid(500, { viewport: { rowHeight: 34 } });
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500, { viewport: { rowHeight: 34 } });
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    // The demo view scrolls its own element; hand it to the core viewport so scrollToRow and viewport:changed work.
    for (const [api, name] of [
      [grid, 'First grid'],
      [second, 'Second grid'],
    ] as const) {
      const el = target.querySelector<HTMLElement>(
        `[role="grid"][aria-label="${name}"]`,
      );
      if (!el) continue;
      api.attachScrollContainer({
        getScrollTop: () => el.scrollTop,
        setScrollTop: (top) => {
          el.scrollTop = top;
        },
        getHeight: () => el.clientHeight,
      });
      el.addEventListener('scroll', () => api.notifyScroll());
    }
    const sync = createSyncGroups();
    const anchor = demo.output('Peer anchor row', 'none', 'Scroll sync');
    const events = demo.log('Scroll sync log');
    const ids = grid
      .getVisibleRows()
      .map((r) => String((r as { id: number }).id));
    sync.joinSyncGroup(grid, 'scroll', {
      gridId: 'first',
      scrollSyncMode: 'rowKey',
      getRowIds: () => ids,
    });
    sync.joinSyncGroup(second, 'scroll', {
      gridId: 'second',
      scrollSyncMode: 'rowKey',
      getRowIds: () => ids,
    });
    sync.onSyncEvent((e) => {
      if (e.type === 'scrollChanged' && e.source === 'sync') {
        anchor.value = e.anchorRowId ?? 'none';
        events.add(`${e.gridId} aligned to ${e.anchorRowId ?? ''}`);
      }
    });
    demo.button('Scroll first grid to row 120', () => {
      grid.scrollToRow('120', 'start');
    });
    demo.button('Scroll first grid to row 300', () => {
      grid.scrollToRow('300', 'start');
    });
  },
} satisfies Example;
