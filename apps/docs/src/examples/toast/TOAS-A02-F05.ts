import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F05',
  title: 'Type-aware ARIA roles and politeness',
  description: 'Errors are announced assertively; other types politely.',
  expectedBehavior:
    'Errors get role alert; others role status. The log shows the role of each toast.',
  code: "toast.error('Failed');            // role=alert\ntoast.info('Saved', { politeness: 'assertive' });",
  run({ toast, button, log, region }) {
    const roleOf = () =>
      log(
        `roles: ${[...(region.shadowRoot?.querySelectorAll('[part~="toast"]') ?? [])].map((el) => `${el.getAttribute('data-type')}=${el.getAttribute('role')}`).join(', ')}`,
      );
    button('Info (status)', () => {
      toast.info('Info');
      setTimeout(roleOf, 50);
    });
    button('Error (alert)', () => {
      toast.error('Error');
      setTimeout(roleOf, 50);
    });
    button('Info, assertive', () => {
      toast.info('Urgent info', { politeness: 'assertive' });
      setTimeout(roleOf, 50);
    });
  },
});
