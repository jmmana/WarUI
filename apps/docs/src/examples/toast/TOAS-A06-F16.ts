import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F16',
  title: 'Drag Resistance',
  description: 'Directions that cannot dismiss feel heavy.',
  expectedBehavior:
    'Dragging left or up moves the toast only a fifth of the pointer distance.',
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
