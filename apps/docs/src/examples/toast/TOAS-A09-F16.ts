import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F16',
  title: 'Unstyled / headless mode',
  description: 'Remove the look and style it yourself.',
  expectedBehavior:
    'Unstyled drops background, border and shadow but keeps behaviour.',
  code: '<war-toaster unstyled></war-toaster>',
  run({ toast, region, button }) {
    button('Toggle unstyled', () => region.toggleAttribute('unstyled'));
    button('Show toast', () => toast.success('Headless', { duration: 8000 }));
  },
});
