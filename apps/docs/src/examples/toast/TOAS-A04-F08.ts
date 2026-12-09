import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F08',
  title: 'Pause on Window Blur',
  description: 'Stop all timers while the window is not focused.',
  expectedBehavior:
    'Switching window, or the simulate button, freezes every toast; coming back resumes.',
  code: '<war-toaster pause-on-blur></war-toaster>',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    const left = (id: string, label: string) =>
      log(`${label}: ${store.getRemaining(id)} ms left`);
    store.on('paused', (event) => left(event.id, 'paused'));
    store.on('resumed', (event) => left(event.id, 'resumed'));
    region.setAttribute('pause-on-blur', '');
    button('Show toast', () =>
      toast('Switch to another window', { duration: 10000 }),
    );
    button('Simulate blur for 3 s', () => {
      window.dispatchEvent(new Event('blur'));
      setTimeout(() => window.dispatchEvent(new Event('focus')), 3000);
    });
  },
});
