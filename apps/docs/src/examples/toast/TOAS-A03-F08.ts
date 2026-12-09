import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F08',
  title: 'Async Actions with Loading State',
  description:
    'A slow action shows a busy label while the other actions stay usable.',
  expectedBehavior:
    'Retry reads Retrying for two seconds, then the toast closes.',
  code: "toast.error('Upload failed', { action: { id: 'retry', label: 'Retry', loadingLabel: 'Retrying', onClick: () => upload() } });",
  run({ toast, button, log }) {
    button('Fail an upload', () =>
      toast.error('Upload failed', {
        duration: 0,
        actions: [
          {
            id: 'retry',
            label: 'Retry',
            loadingLabel: 'Retrying',
            onClick: () => new Promise((done) => setTimeout(done, 2000)),
          },
          {
            id: 'details',
            label: 'Details',
            dismiss: 'never',
            onClick: () => log('details still works'),
          },
        ],
      }),
    );
  },
});
