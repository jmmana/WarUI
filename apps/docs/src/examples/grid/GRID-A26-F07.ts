import { createSyncGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `sync.joinSyncGroup(a, "g", { gridId: "a", filterBridge, filterFieldMap: { b: { name: "title" } }, ignoreUnmapped: false });`;

export default {
  featureId: 'GRID-A26-F07',
  title: 'Cross-grid filter synchronization',
  description:
    'Filters are translated to the peer field names; unmapped fields can warn; clearing clears the peer.',
  expectedBehavior:
    'Typing a name filter sets the mapped filter on the peer; an age filter is unmapped and logs a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSyncGroups',
      description:
        'Filter sync with filterFieldMap, ignoreUnmapped and syncWarning events.',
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
    let modelA: Record<string, unknown> = {};
    let modelB: Record<string, unknown> = {};
    const la = new Set<() => void>();
    const lb = new Set<() => void>();
    const peerModel = demo.output('Peer filter model', '{}', 'Filter sync');
    const warnings = demo.log('Sync warnings');
    const bridgeA = {
      get: () => modelA,
      set: (m: Record<string, unknown>) => {
        modelA = m;
        la.forEach((l) => l());
      },
      onChange: (l: () => void) => {
        la.add(l);
        return () => la.delete(l);
      },
    };
    const bridgeB = {
      get: () => modelB,
      set: (m: Record<string, unknown>) => {
        modelB = m;
        peerModel.value = JSON.stringify(m);
        lb.forEach((l) => l());
      },
      onChange: (l: () => void) => {
        lb.add(l);
        return () => lb.delete(l);
      },
    };
    sync.joinSyncGroup(grid, 'flt', {
      gridId: 'first',
      filterBridge: bridgeA,
      filterFieldMap: { second: { name: 'title' } },
      ignoreUnmapped: false,
    });
    sync.joinSyncGroup(second, 'flt', {
      gridId: 'second',
      filterBridge: bridgeB,
      filterFieldMap: { first: { title: 'name' } },
    });
    sync.onSyncEvent((e) => {
      if (e.type === 'syncWarning') warnings.add(e.message);
    });
    demo.input('Name contains', { type: 'search' }, (t) => {
      bridgeA.set(t ? { ...modelA, name: { op: 'contains', value: t } } : {});
    });
    demo.button('Add age filter', () => {
      bridgeA.set({ ...modelA, age: { op: 'gt', value: 30 } });
    });
  },
} satisfies Example;
