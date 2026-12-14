import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F11',
  title: 'Incremental patch operations',
  expected:
    'A local feed applies add, update, remove and move patches to 500 tickers. Invalid updates emit patchError without corrupting existing data. Stop the feed to inspect individual changes.',
  controls: [
    {
      name: 'rate',
      label: 'Operations per second',
      type: 'number',
      default: 20,
      min: 1,
      max: 100,
    },
    ...['add', 'update', 'remove', 'move'].map((name) => ({
      name,
      label: `${name} weight`,
      type: 'number' as const,
      default: name === 'update' ? 7 : 1,
      min: 0,
      max: 10,
    })),
    check('highlight', 'Highlight updates', true),
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'symbol';
    list.descriptionField = 'price';
    list.patchMode = true;
    list.animateChanges = Boolean(values.highlight);
    list.items = Array.from({ length: 500 }, (_, id) => ({
      id,
      symbol: `TICK${id}`,
      price: 100 + id,
    }));
    let next = 500;
    let running = true;
    list.addEventListener('patchError', (event) =>
      log(`patchError: ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    const tick = () => {
      if (!list.isConnected) return;
      if (running) {
        const weights = ['add', 'update', 'remove', 'move'].flatMap((type) =>
          Array.from({ length: Math.max(0, Number(values[type])) }, () => type),
        );
        const type = weights[Math.floor(Math.random() * weights.length)];
        const row = list.items[
          Math.floor(Math.random() * list.items.length)
        ] as { id: number } | undefined;
        if (type === 'add') {
          const id = next++;
          list.applyPatch([
            {
              type: 'add',
              key: id,
              item: { id, symbol: `TICK${id}`, price: 100 },
            },
          ]);
        } else if (row && type === 'update')
          list.applyPatch([
            {
              type: 'update',
              key: row.id,
              changes: { price: Math.round(Math.random() * 1000) },
            },
          ]);
        else if (row && type === 'remove')
          list.applyPatch([{ type: 'remove', key: row.id }]);
        else if (row && type === 'move')
          list.applyPatch([{ type: 'move', key: row.id, index: 0 }]);
      }
      setTimeout(tick, 1000 / Math.max(1, Number(values.rate)));
    };
    button('Send invalid operation', () =>
      list.applyPatch([
        { type: 'update', key: 'missing-ticker', changes: { price: 0 } },
      ]),
    );
    button('Pause / resume feed', () => {
      running = !running;
      log(`${running ? 'Running' : 'Paused'}; ${list.items.length} tickers.`);
    });
    tick();
  },
});
