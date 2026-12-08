import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F05',
  title: 'Programmatic dismiss by id',
  description: 'Close with a transition, or remove at once.',
  expectedBehavior: 'Both return true when the toast existed.',

  code: "toast.dismiss(id, { reason: 'saved' });\ntoast.remove(id);",
  run({ toast, button, log }) {
    let id = '';
    button('Create', () => {
      id = toast('Close me from code', { duration: 0 }).id;
    });
    button('dismiss(id)', () => log(`dismiss ${toast.dismiss(id)}`));
    button('remove(id)', () => log(`remove ${toast.remove(id)}`));
  },
});
