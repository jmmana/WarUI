import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F21',
  title: 'Promise toasts with cancellation via AbortSignal',
  description: 'Offer a Cancel action while a task runs.',
  expectedBehavior: 'Cancel aborts the signal and shows Export cancelled.',

  code: 'toast.promise((signal) => fetch(url, { signal }), messages, { cancellable: true });',
  run({ toast, button, log }) {
    button('Export', () => {
      toast
        .promise(
          (signal) =>
            new Promise<void>((resolve) => {
              const timer = setTimeout(resolve, 5000);
              signal.addEventListener('abort', () => {
                clearTimeout(timer);
                log('task aborted');
              });
            }),
          {
            loading: 'Exporting',
            success: 'Exported',
            error: 'Failed',
            cancelled: 'Export cancelled',
          },
          { cancellable: true },
        )
        .unwrap()
        .catch((reason: Error) => log(reason.name));
    });
  },
});
