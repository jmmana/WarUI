import type { GridEventMap } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const grid = productGrid(20);
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Grid event log');
    log.setAttribute('aria-live', 'polite');
    const choices = [
      'sortChanged',
      'filterChanged',
      'selectionChanged',
      'cellFocused',
    ] as const;
    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Event listeners';
    fieldset.append(legend);
    const checkbox = (name: string, checked: boolean) => {
      const field = doc.createElement('input');
      field.type = 'checkbox';
      field.checked = checked;
      const label = doc.createElement('label');
      label.append(field, ' ' + name);
      fieldset.append(label);
      return field;
    };
    const enabled = choices.map((event) => ({
      event,
      field: checkbox(event, true),
    }));
    const once = checkbox('Use once', false);
    let controller = new AbortController();
    const subscribe = () => {
      controller.abort();
      controller = new AbortController();
      const signal = controller.signal;
      for (const { event, field } of enabled) {
        if (!field.checked) continue;
        const append = (payload: GridEventMap[typeof event]) => {
          const entry = doc.createElement('li');
          entry.textContent = event + ': ' + JSON.stringify(payload);
          log.append(entry);
        };
        if (once.checked) grid.once(event, append, { signal });
        else grid.on(event, append, { signal });
      }
    };
    fieldset.addEventListener('change', subscribe);
    subscribe();
    let ascending = true;
    target.append(
      fieldset,
      action(doc, 'Sort rows', () => {
        grid.setSort([
          { columnId: 'price', direction: ascending ? 'asc' : 'desc' },
        ]);
        ascending = !ascending;
      }),
      action(doc, 'Toggle filter', () =>
        grid.setPipeline(
          grid.getState().query.pipeline.filter
            ? {}
            : { filter: (row) => row.stock > 0 },
        ),
      ),
      action(doc, 'Toggle selection', () =>
        grid.setSelection(grid.getState().selection.rowIds.length ? [] : ['0']),
      ),
      action(doc, 'Focus first cell', () => grid.focusCell('0', 'name')),
      action(doc, 'Abort all listeners', () => controller.abort()),
      action(doc, 'Clear log', () => log.replaceChildren()),
      log,
    );
  },
} satisfies Example;
