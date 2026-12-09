import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F12',
  title: 'Swipe-to-Dismiss Basics',
  description: 'Drag a toast away to dismiss it.',
  expectedBehavior: 'Drag towards the right edge: it closes with reason swipe.',
  code: '<war-toaster swipe></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('swipe', '');
    button(
      'Show toast',
      () =>
        void toast('Swipe me', { duration: 0 }).closed.then(({ reason }) =>
          log(`closed: ${reason}`),
        ),
    );
  },
});
