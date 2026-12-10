import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F19',
  title: 'Lifecycle, teardown and HMR safety',
  description: 'Destroying a store closes everything it holds.',
  expectedBehavior: 'After destroy, no toast stays active.',
  code: 'store.destroy();',
  run({ toast, region, button, log, create }) {
    button('Create and destroy', () => {
      const temp = create({ id: 'teardown', bufferBeforeMount: false });
      const handle = temp.show('Short lived', { duration: 60000 });
      log(`before: active=${handle.isActive()}`);
      temp.destroy();
      log(`after: active=${handle.isActive()}`);
    });
  },
});
