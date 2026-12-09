import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F15',
  title: 'data-state and data attributes for state-driven styling',
  description: 'Data attributes expose the state to CSS.',
  expectedBehavior:
    'The log shows the attributes; hover changes data-state to paused.',
  code: 'war-toaster::part(toast) { /* [data-type], [data-state], [data-position] */ }',
  run({ toast, store, region, button, log }) {
    button('Show and inspect', () => {
      toast.success('Inspect me', { duration: 8000 });
      setTimeout(() => {
        const el = region.shadowRoot!.querySelector('[data-toast-id]')!;
        log(
          [...el.attributes]
            .filter((a) => a.name.startsWith('data-'))
            .map((a) => `${a.name}=${a.value}`)
            .join(' '),
        );
      }, 300);
    });
    store.on('paused', () => log('data-state=paused'));
  },
});
