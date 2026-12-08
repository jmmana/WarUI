import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F17',
  title: 'Dismiss-all with filters',
  description: 'Clear everything, optionally keeping persistent toasts.',
  expectedBehavior: 'The log shows how many were dismissed.',
  controls: [check('keep', 'Keep persistent toasts', true)],
  code: 'toast.dismissAll({ keepPersistent: true });',
  run({ toast, button, log, values }) {
    button('Add set', () => {
      toast('Temporary', { duration: 20000 });
      toast('Persistent', { duration: 0 });
    });
    button('Dismiss all', () =>
      log(
        `dismissed ${toast.dismissAll({ keepPersistent: Boolean(values.keep) })}`,
      ),
    );
  },
});
