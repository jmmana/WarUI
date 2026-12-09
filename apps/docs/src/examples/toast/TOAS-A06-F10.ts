import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F10',
  title: 'prefers-reduced-motion Fallback',
  description: 'Reduced motion removes the animation.',
  expectedBehavior:
    'With reduce motion in your system, or the button, toasts appear instantly.',
  code: '@media (prefers-reduced-motion: reduce) { /* built in */ }',
  run({ toast, region, button }) {
    for (const value of ['system', 'reduce'])
      button(value, () => {
        region.setAttribute('motion', value);
        toast(`motion: ${value}`, { duration: 2500 });
      });
  },
});
