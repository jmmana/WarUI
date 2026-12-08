import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F10',
  title: 'Promise-based toasts',
  description: 'One toast follows a promise from loading to result.',
  expectedBehavior: 'The toast shows loading, then success or error.',
  controls: [check('fail', 'Make it fail')],
  code: "toast.promise(save(), { loading: 'Saving', success: 'Saved', error: 'Failed' });",
  run({ toast, button, log, values }) {
    button('Run', () => {
      const work = new Promise<number>((resolve, reject) =>
        setTimeout(
          () => (values.fail ? reject(new Error('offline')) : resolve(3)),
          1500,
        ),
      );
      toast
        .promise(work, {
          loading: 'Saving',
          success: (count) => `Saved ${count} files`,
          error: (reason) => `Failed: ${(reason as Error).message}`,
        })
        .unwrap()
        .then(
          () => log('resolved'),
          () => log('rejected'),
        );
    });
  },
});
