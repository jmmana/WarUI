import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F17',
  title: 'Snap-Back Animation on Cancelled Swipe',
  description: 'A cancelled swipe returns to place.',
  expectedBehavior: 'Drag a little and release: it animates back.',
  code: '<war-toaster swipe swipe-threshold="150"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('swipe-threshold', '150');
    region.setAttribute('swipe-velocity', '99');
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
  },
});
