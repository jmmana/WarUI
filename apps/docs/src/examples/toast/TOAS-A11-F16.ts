import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F16',
  title: 'Leak-Free Teardown via destroy()',
  description: 'destroy() removes toasts, timers and listeners.',
  expectedBehavior:
    'After destroy there are no toasts left and each closed with reason unmount.',
  code: "createToaster({ id: 'wizard' }).destroy();",
  run({ toast, store, region, button, log }) {
    button('Add 3', () => {
      for (let n = 1; n <= 3; n++)
        void toast(`Toast ${n}`, { duration: 0 }).closed.then(({ reason }) =>
          log(`closed: ${reason}`),
        );
    });
    button('Destroy', () => {
      store.destroy();
      log(`left: ${store.getAll().length}`);
      setTimeout(() =>
        region.setAttribute(
          'toaster-id',
          `${region.getAttribute('toaster-id')}x`,
        ),
      );
    });
  },
});
