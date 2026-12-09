import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F16',
  title: 'Contrast-compliant severity tokens',
  description: 'Severity uses theme colors plus a written label.',
  expectedBehavior:
    'Each toast shows its type in words, so color is not the only cue.',
  code: '<war-toaster severity-label></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('severity-label', '');
    const report = () =>
      setTimeout(() => {
        const shown = region.shadowRoot!.querySelectorAll('[data-toast-id]');
        log(
          [...shown]
            .map(
              (t) =>
                `${t.getAttribute('data-type')}: role=${t.getAttribute('role')}`,
            )
            .join(', '),
        );
      }, 200);
    button('All severities', () => {
      for (const type of ['info', 'success', 'warning', 'error'] as const)
        toast[type]('Message', { duration: 8000 });
    });
  },
});
