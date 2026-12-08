import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F03',
  title: 'Returned toast handle',
  description:
    'Every call returns a handle to update, close and await the toast.',
  expectedBehavior:
    'The log shows the id and, once the toast leaves, the close reason.',

  code: "const handle = toast('Uploading');\nhandle.update({ message: 'Almost done' });\nconst { reason } = await handle.closed;",
  run({ toast, button, log }) {
    let handle: ReturnType<typeof toast> | undefined;
    button('Create', () => {
      handle = toast('Uploading', { duration: 0 });
      log(`id ${handle.id}`);
      void handle.closed.then(({ reason }) => log(`closed: ${reason}`));
    });
    button('Update', () => handle?.update({ message: 'Almost done' }));
    button('Dismiss', () => handle?.dismiss());
    button('Is active?', () => log(`active ${handle?.isActive() ?? false}`));
  },
});
