import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F09',
  title: 'Pause on Page Visibility Change',
  description: 'Timers wait while the tab is hidden.',
  expectedBehavior:
    'Switch tabs and come back: the toast continues from its remaining time.',
  code: 'toaster.noPauseOnPageHidden = false;',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    const left = (id: string, label: string) =>
      log(`${label}: ${store.getRemaining(id)} ms left`);
    store.on('paused', (event) => left(event.id, 'paused'));
    store.on('resumed', (event) => left(event.id, 'resumed'));
    button('Show toast', () =>
      toast('Switch tabs and return', { duration: 8000 }),
    );
  },
});
