import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F03',
  title: 'role=status and role=alert semantics',
  description: 'Status for news, alert for problems.',
  expectedBehavior:
    'The log shows role=status for success and role=alert for error.',
  code: "toast.error('Failed'); // role=alert",
  run({ toast, region, button, log }) {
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
    for (const type of ['info', 'success', 'warning', 'error'] as const)
      button(type, () => {
        toast.dismissAll({ animate: false });
        toast[type](type);
        report();
      });
  },
});
