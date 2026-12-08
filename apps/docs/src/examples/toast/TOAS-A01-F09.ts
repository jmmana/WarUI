import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F09',
  title: 'Update-in-place of content and type',
  description: 'Change the text and type without a new toast.',
  expectedBehavior: 'The same toast moves from loading to success.',

  code: "const { id } = toast.loading('Uploading');\ntoast.update(id, { type: 'success', message: 'Uploaded' });",
  run({ toast, button, log }) {
    let id = '';
    button('Start', () => {
      id = toast.loading('Uploading', { id: 'upload' }).id;
    });
    button('Finish', () =>
      log(
        `updated ${toast.update(id, { type: 'success', message: 'Uploaded' })}`,
      ),
    );
  },
});
