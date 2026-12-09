import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F15',
  title: 'Velocity (Flick) Dismissal',
  description: 'A quick flick dismisses even when short.',
  expectedBehavior:
    'A fast flick closes it although it moved less than the threshold.',
  code: '<war-toaster swipe swipe-velocity="0.5"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('swipe-threshold', '300');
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
