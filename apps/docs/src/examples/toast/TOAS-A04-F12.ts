import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F12',
  title: 'Visual Countdown Indicator',
  description: 'A bar shows the time left.',
  expectedBehavior:
    'The bar shrinks to empty, freezes while paused, and is absent on persistent toasts.',
  code: '<war-toaster progress="bar"></war-toaster>',
  run({ toast, region, button }) {
    region.setAttribute('progress', 'bar');
    button('Timed', () => toast('Closing soon', { duration: 8000 }));
    button('Persistent', () => toast('Stays', { duration: 0 }));
  },
});
