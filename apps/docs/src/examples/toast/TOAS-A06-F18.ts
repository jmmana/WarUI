import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F18',
  title: 'Swipe Lifecycle Events and Dismiss Reasons',
  description: 'Follow the swipe and veto it.',
  expectedBehavior:
    'Each phase is logged. While locked, the start is prevented and the toast stays.',
  code: "toaster.addEventListener('war-toast-swipe', (e) => { if (locked) e.preventDefault(); });",
  run({ toast, region, button, log }) {
    let locked = false;
    region.addEventListener('war-toast-swipe', (event) => {
      if (
        locked &&
        (event as CustomEvent<{ phase: string }>).detail.phase === 'start'
      )
        event.preventDefault();
    });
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
    button('Lock or unlock', () =>
      log((locked = !locked) ? 'locked' : 'unlocked'),
    );
  },
});
