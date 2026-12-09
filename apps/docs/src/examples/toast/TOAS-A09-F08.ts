import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F08',
  title: 'Forced-colors (Windows High Contrast) mode support',
  description: 'Windows High Contrast keeps toasts outlined.',
  expectedBehavior:
    'Under forced colors each toast has a system-color border and visible focus.',
  code: '@media (forced-colors: active) { /* built in */ }',
  run({ toast, region, button }) {
    region.setAttribute('severity-label', '');
    button('Show toast', () =>
      toast.error('Visible in forced colors', {
        duration: 0,
        action: { id: 'ok', label: 'OK' },
      }),
    );
  },
});
