import type { GridEventMap } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const controller = new AbortController();
api.on('sortChanged', ({ sort }) => console.log(sort), { priority: 1, signal: controller.signal });
api.once('selectionChanged', ({ rowIds }) => console.log(rowIds));
controller.abort();`;

export default {
  featureId: 'GRID-A01-F07',
  title: 'Typed grid events',
  description:
    'Subscribe to committed grid events and inspect their local payloads.',
  expectedBehavior:
    'Enabled listeners log events. Once listeners run once, and abort removes every listener attached with the signal.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'on',
      description:
        'Registers a typed listener with optional priority and abort signal.',
    },
    {
      kind: 'Method',
      name: 'once',
      description: 'Removes the listener before its first invocation.',
    },
    {
      kind: 'Method',
      name: 'off',
      description: 'Removes all matching listener registrations for the event.',
    },
    {
      kind: 'Type',
      name: 'GridEventMap',
      description: 'Maps event names to typed payloads.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const log = demo.log('Grid event log', 'Typed events');
    const choices = [
      'sortChanged',
      'filterChanged',
      'selectionChanged',
      'cellFocused',
    ] as const;
    const enabled = choices.map((event) => ({
      event,
      field: demo.toggle(event, true, () => subscribe()),
    }));
    const once = demo.toggle('Use once', false, () => subscribe());
    let controller = new AbortController();
    function subscribe() {
      controller.abort();
      controller = new AbortController();
      const signal = controller.signal;
      for (const { event, field } of enabled) {
        if (!field.checked) continue;
        const append = (payload: GridEventMap[typeof event]) =>
          log.add(event + ': ' + JSON.stringify(payload));
        if (once.checked) grid.once(event, append, { signal });
        else grid.on(event, append, { signal });
      }
    }
    subscribe();
    let ascending = true;
    demo.button('Sort rows', () => {
      grid.setSort([
        { columnId: 'age', direction: ascending ? 'asc' : 'desc' },
      ]);
      ascending = !ascending;
    });
    demo.button('Toggle filter', () =>
      grid.setPipeline(
        grid.getState().query.pipeline.filter
          ? {}
          : { filter: (row) => row.age > 30 },
      ),
    );
    demo.button('Toggle selection', () =>
      grid.setSelection(grid.getState().selection.rowIds.length ? [] : ['0']),
    );
    demo.button('Focus first cell', () => grid.focusCell('0', 'name'));
    demo.button('Abort all listeners', () => controller.abort());
    demo.button('Clear log', () => log.clear());
  },
} satisfies Example;
