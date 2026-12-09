import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F19',
  title:
    'Accessible Alternatives to Swipe and Timer Pausing During Interaction',
  description: 'Everything a swipe does also works without one.',
  expectedBehavior:
    'Close button or Escape dismisses; hovering or focusing pauses the timer.',
  code: '<war-toaster swipe></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('swipe', '');
    region.setAttribute('progress', 'bar');
    region.setAttribute('hotkey', 'alt+t');
    button(
      'Show toast',
      () =>
        void toast('Alt+T, then Escape', { duration: 10000 }).closed.then(
          ({ reason }) => log(`closed: ${reason}`),
        ),
    );
  },
});
