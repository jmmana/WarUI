import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F15',
  title: 'Auto-dismiss progress bar',
  description: 'A bar shows the time left before the toast closes.',
  expectedBehavior:
    'The bar shrinks over the toast duration and dims while paused on hover or focus.',
  code: '<war-toaster progress="bar"></war-toaster>',
  run({ toast, button, region }) {
    region.setAttribute('progress', 'bar');
    button('Show 8 s toast', () =>
      toast.info('Closing soon', { duration: 8000 }),
    );
  },
});
