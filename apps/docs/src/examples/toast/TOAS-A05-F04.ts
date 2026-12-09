import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F04',
  title: 'Safe-Area Insets',
  description: 'Keep toasts clear of notches and home indicators.',
  expectedBehavior:
    'The device safe area is added to the offset. The button sets a custom inset to show it on any screen.',
  code: 'war-toaster { --war-toaster-safe-area-block: 34px; } /* default: env(safe-area-inset-*) */',
  run({ toast, region, button }) {
    button('Show toast', () =>
      toast('Above the home indicator', { duration: 0 }),
    );
    button('Simulate 34px inset', () =>
      region.style.setProperty('--war-toaster-safe-area-block', '34px'),
    );
    button('Device value', () => region.removeAttribute('style'));
  },
});
