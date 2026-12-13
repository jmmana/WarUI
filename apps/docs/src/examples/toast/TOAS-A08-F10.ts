import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F10',
  title: 'Swipe-to-dismiss direction mirroring',
  description: 'Swipe toward the screen edge in both directions.',
  expectedBehavior:
    'The log shows the physical direction that dismisses: right in LTR, left in RTL.',
  controls: [
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl']),
    choice('swipe', 'swipeDirection', 'toward-edge', [
      'toward-edge',
      'inline-end',
      'inline-start',
      'up',
      'down',
      'none',
    ]),
  ],
  code: '<war-toaster swipe swipe-directions="toward-edge" position="bottom-end"></war-toaster>',
  run({ toast, button, log, region, values }) {
    region.setAttribute('swipe', '');
    region.setAttribute('position', 'bottom-end');
    region.setAttribute('swipe-directions', String(values.swipe));
    region.setAttribute('dir', String(values.dir));
    region.addEventListener('war-toast-swipe', (event) => {
      const { phase, direction, distance } = (
        event as CustomEvent<{
          phase: string;
          direction: string;
          distance: number;
        }>
      ).detail;
      if (phase !== 'move')
        log(`${phase} ${direction} ${Math.round(distance)}px`);
    });
    button('Show toast', () =>
      toast('Swipe me', { duration: 0, closeButton: 'always' }),
    );
  },
});
