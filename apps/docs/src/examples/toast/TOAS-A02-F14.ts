import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F14',
  title: 'Promise lifecycle toast',
  description:
    'toast.promise follows a promise through loading, success and error.',
  expectedBehavior:
    'The toast shows Loading, then Success or the error message.',
  code: "toast.promise(save(), {\n  loading: 'Saving...',\n  success: 'Saved',\n  error: (e) => String(e),\n});",
  run({ toast, button }) {
    const run = (fail: boolean) =>
      new Promise((resolve, reject) =>
        setTimeout(
          () => (fail ? reject(new Error('Network down')) : resolve('ok')),
          1500,
        ),
      );
    button('Succeed', () =>
      toast.promise(run(false), {
        loading: 'Saving...',
        success: 'Saved',
        error: (e) => String(e),
      }),
    );
    button('Fail', () =>
      toast.promise(run(true), {
        loading: 'Saving...',
        success: 'Saved',
        error: (e) => (e as Error).message,
      }),
    );
  },
});
