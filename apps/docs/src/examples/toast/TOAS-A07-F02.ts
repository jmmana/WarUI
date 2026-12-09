import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F02',
  title: 'Severity-to-politeness mapping',
  description: 'Severity decides how urgently it is announced.',
  expectedBehavior:
    'Errors are assertive; the others polite. The map button makes warnings assertive too.',
  code: "toaster.politenessMap = { warning: 'assertive' };",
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
    button(
      'Warnings assertive',
      () =>
        ((region as HTMLElement & { politenessMap: object }).politenessMap = {
          warning: 'assertive',
        }),
    );
  },
});
