import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F14',
  title: 'Swipe Distance Threshold',
  description: 'Set how far a swipe must travel.',
  expectedBehavior: 'With 200px a short drag snaps back; with 40px it closes.',
  code: '<war-toaster swipe swipe-threshold="200"></war-toaster>',
  run({ toast, region, button, log }) {
    region.addEventListener('war-toast-swipe', (event) => {
      const { phase, direction, distance } = (
        event as CustomEvent<{
          phase: string;
          direction: string;
          distance: number;
        }>
      ).detail;
      if (phase !== 'move') log(`${phase} ${direction} ${distance}px`);
    });
    region.setAttribute('swipe', '');
    button(
      'Show toast',
      () =>
        void toast('Swipe me', { duration: 0 }).closed.then(({ reason }) =>
          log(`closed: ${reason}`),
        ),
    );
    region.setAttribute('swipe-velocity', '99');
    for (const px of ['40', '200'])
      button(`${px}px`, () => region.setAttribute('swipe-threshold', px));
  },
});
