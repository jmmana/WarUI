import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F09',
  title: 'Per-toast history opt-out and content redaction',
  description: 'Keep private toasts out of the log or redact them.',
  expectedBehavior:
    'The opted-out toast leaves no entry; the redacted one is stored with masked text.',

  code: "toast('Card 4242', { historyRedact: (entry) => ({ ...entry, message: 'Card ****' }) });\ntoast('Private', { history: false });",
  run({ toast, button, log, create, toasterId }) {
    create({ id: toasterId, history: true });
    button('Opt out', () => {
      toast('Private', { history: false }).dismiss();
      log(`entries: ${toast.getHistory().length}`);
    });
    button('Redact', () => {
      toast('Card 4242 charged', {
        historyRedact: (entry) => ({ ...entry, message: 'Card **** charged' }),
      }).dismiss();
      log(toast.getHistory()[0]?.message ?? '');
    });
  },
});
