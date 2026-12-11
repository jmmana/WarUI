import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F01',
  title: 'Enable in-memory dismissed-toast history',
  description: 'Turn on a log of dismissed toasts.',
  expectedBehavior:
    'Each dismissed toast is added to the history, newest first. Nothing is stored until history is on.',

  code: 'createToaster({ history: true });\ntoast.getHistory();',
  run({ toast, button, log, create, toasterId }) {
    create({ id: toasterId, history: true });
    button('Show and dismiss', () => {
      toast(`Message ${toast.getHistory().length + 1}`).dismiss();
      log(
        `history: ${toast
          .getHistory()
          .map((e) => e.message)
          .join(', ')}`,
      );
    });
  },
});
