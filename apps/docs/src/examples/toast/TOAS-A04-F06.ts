import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F06',
  title: 'Pause on Hover',
  description: 'Hovering freezes the remaining time.',
  expectedBehavior:
    'Hover freezes the seconds; leaving continues from there. With the option off hover has no effect.',
  code: 'toaster.noPauseOnHover = false; // set true to turn it off',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    const left = (id: string, label: string) =>
      log(`${label}: ${store.getRemaining(id)} ms left`);
    store.on('paused', (event) => left(event.id, 'paused'));
    store.on('resumed', (event) => left(event.id, 'resumed'));
    button('Show toast', () => toast('Hover me', { duration: 8000 }));
    button('Toggle pause on hover', () =>
      log(
        region.toggleAttribute('no-pause-on-hover')
          ? 'hover pause off'
          : 'hover pause on',
      ),
    );
  },
});
