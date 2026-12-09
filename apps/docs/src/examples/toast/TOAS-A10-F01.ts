import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F01',
  title: 'Framework-agnostic core toaster store',
  description: 'The store runs with no DOM and no framework.',
  expectedBehavior:
    'The store reports toasts it holds without any rendered region.',
  code: "const store = createToaster({ id: 'core' });\nstore.show('Hello');",
  run({ toast, region, button, log, store, create }) {
    button('Use the bare store', () => {
      const bare = create({ id: 'bare-core', bufferBeforeMount: false });
      const handle = bare.show('No DOM needed', { duration: 60000 });
      log(`held ${bare.getSnapshot().length} toast, state ${handle.state}`);
      bare.destroy();
    });
  },
});
