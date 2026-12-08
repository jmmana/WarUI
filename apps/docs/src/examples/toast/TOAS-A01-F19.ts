import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F19',
  title: 'Lifecycle hooks with async veto',
  description: 'beforeDismiss can keep a toast open.',
  expectedBehavior: 'With the veto on, the close button does nothing.',
  controls: [check('veto', 'Veto dismissal', true)],
  code: "toast('Unsaved', { beforeDismiss: async () => await confirmLeave() });",
  run({ toast, button, log, values }) {
    button('Show', () =>
      toast('Try to close me', {
        duration: 0,
        beforeDismiss: () => {
          log(values.veto ? 'dismiss vetoed' : 'dismiss allowed');
          return !values.veto;
        },
      }),
    );
  },
});
