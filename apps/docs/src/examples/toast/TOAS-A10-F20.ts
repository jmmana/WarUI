import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F20',
  title: 'Local event hooks for app integration (no telemetry)',
  description: 'Listen to toast events in your own code.',
  expectedBehavior:
    'Each lifecycle event is logged locally; nothing is sent anywhere.',
  code: "store.on('visible', (event) => console.log(event.id));",
  run({ toast, region, button, log, store }) {
    for (const name of ['visible', 'removed', 'deduplicated'] as const)
      store.on(name, (event) => log(`${name}: ${event.id}`));
    button('Show', () => toast('Watch the log', { duration: 1500 }));
    button('Duplicate', () =>
      toast('Same', { dedupeKey: 'same', duration: 1500 }),
    );
  },
});
