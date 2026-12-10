import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F14',
  title: 'Length limits and truncation safety',
  description: 'Long text is cut on a character boundary.',
  expectedBehavior: 'Text is cut to the limit and ends with an ellipsis.',
  code: '<war-toaster max-message-length="20"></war-toaster>',
  run({ toast, region, button, log, store }) {
    button('Long message', () => {
      store.configure({ maxMessageLength: 20 });
      const handle = toast('😀'.repeat(60), { duration: 60000 });
      const shown = toast.getAll().find((t) => t.id === handle.id)!.message;
      log(`shown: ${String(shown)} (${[...String(shown)].length} characters)`);
    });
  },
});
