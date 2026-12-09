import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F13',
  title: 'Swipe Direction Configuration',
  description: 'Choose which directions dismiss.',
  expectedBehavior: 'Only the chosen direction closes; others resist.',
  code: '<war-toaster swipe swipe-directions="up left"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('swipe', '');
    button(
      'Show toast',
      () =>
        void toast('Swipe me', { duration: 0 }).closed.then(({ reason }) =>
          log(`closed: ${reason}`),
        ),
    );
    for (const directions of ['right', 'up left', 'down'])
      button(directions, () =>
        region.setAttribute('swipe-directions', directions),
      );
  },
});
