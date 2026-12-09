import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F06',
  title: 'Easing Tokens and Custom Curves',
  description: 'Use your own easing curves.',
  expectedBehavior: 'With the overshoot curve the toast bounces as it enters.',
  code: 'war-toaster {\n  --war-toast-easing-enter: cubic-bezier(0.2, 1.6, 0.4, 1);\n  --war-toast-duration-enter: 600ms;\n}',
  run({ toast, region, button }) {
    region.style.setProperty(
      '--war-toast-easing-enter',
      'cubic-bezier(0.2, 1.6, 0.4, 1)',
    );
    region.style.setProperty('--war-toast-duration-enter', '600ms');
    button('Show toast', () => toast.success('Saved', { duration: 3000 }));
  },
});
