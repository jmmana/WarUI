import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F07',
  title: 'Pause on Keyboard Focus',
  description: 'Keyboard focus inside the toast pauses it.',
  expectedBehavior:
    'Tab in pauses, Tab between its buttons changes nothing, Tab out resumes.',
  code: 'toaster.noPauseOnFocus = false;',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    const left = (id: string, label: string) =>
      log(`${label}: ${store.getRemaining(id)} ms left`);
    store.on('paused', (event) => left(event.id, 'paused'));
    store.on('resumed', (event) => left(event.id, 'resumed'));
    button('Show toast', () =>
      toast('Tab into me', {
        duration: 10000,
        actions: [
          { id: 'a', label: 'First' },
          { id: 'b', label: 'Second' },
        ],
      }),
    );
  },
});
