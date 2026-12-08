import { createBeforeEvents, guardedSetSort } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const before = createBeforeEvents({ timeoutMs: 300 });
before.before("beforeSortChange", (e) => { e.preventDefault(); });
await guardedSetSort(grid, before, sort);`;

export default {
  featureId: 'GRID-A26-F03',
  title: 'Cancelable before-events',
  description:
    'Handlers can veto, coerce or time out a change before it is applied.',
  expectedBehavior:
    'An async veto cancels the sort, coercion forces ascending, and a handler that never resolves is allowed after the timeout.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createBeforeEvents',
      description:
        'Before-event handlers with preventDefault, async veto and timeout.',
    },
    {
      kind: 'Function',
      name: 'guardedSetSort',
      description: 'Applies a sort only if the before-event allows it.',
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
    const before = createBeforeEvents({ timeoutMs: 300 });
    const result = demo.output('Sort result', '', 'Before events');
    const flags = { veto: false, coerce: false, hang: false };
    before.before<{ columnId: string; direction: 'asc' | 'desc' }[]>(
      'beforeSortChange',
      async (e) => {
        if (flags.coerce)
          e.payload = e.payload.map((s) => ({
            ...s,
            direction: 'asc' as const,
          }));
        if (flags.hang) await new Promise<void>(() => {});
        if (flags.veto) return false;
      },
    );
    demo.toggle('Veto sort changes (async)', false, (on) => {
      flags.veto = on;
    });
    demo.toggle('Coerce direction to asc', false, (on) => {
      flags.coerce = on;
    });
    demo.toggle('Handler never resolves', false, (on) => {
      flags.hang = on;
    });
    demo.button('Sort Age descending (guarded)', async () => {
      const applied = await guardedSetSort(grid, before, [
        { columnId: 'age', direction: 'desc' },
      ]);
      result.value = applied
        ? `applied ${grid.getSortModel()[0]?.direction ?? ''}`
        : 'cancelled';
    });
  },
} satisfies Example;
