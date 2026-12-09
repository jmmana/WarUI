import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F12',
  title: 'Per-toast style overrides',
  description: 'Style one toast differently.',
  expectedBehavior:
    'Only the highlighted toast gets the large radius and color.',
  code: "toast('Hi', { style: '--war-toast-radius: 2rem', className: 'promo' });",
  run({ toast, button }) {
    button('Normal', () => toast('Normal', { duration: 5000 }));
    button('Highlighted', () =>
      toast('Highlighted', {
        duration: 5000,
        className: 'promo',
        style:
          '--war-toast-radius: 2rem; --war-toast-accent: var(--war-color-primary); --war-toast-bg: var(--war-color-surface)',
      }),
    );
  },
});
