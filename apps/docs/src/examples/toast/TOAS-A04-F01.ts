import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F01',
  title: 'Default Auto-Dismiss Duration',
  description: 'Every toast closes after the region default.',
  expectedBehavior:
    'Both buttons set the default; new toasts close after it with reason timeout.',
  code: 'toaster.defaultDuration = 4000;',
  run({ toast, store, region, button, log }) {
    const show = (message: string, options = {}) => {
      const start = Date.now();
      void toast(message, options).closed.then(({ reason }) =>
        log(`${message}: ${reason} after ${Date.now() - start} ms`),
      );
    };
    for (const ms of [2000, 6000])
      button(`Default ${ms / 1000} s`, () => {
        region.setAttribute('default-duration', String(ms));
        store.configure({ defaultDuration: ms });
        show(`default ${ms}`);
      });
  },
});
