import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F18',
  title: 'Action Error Handling and Retry',
  description: 'A rejected action stays and offers Retry.',
  expectedBehavior:
    'The first try fails with an inline message and a Retry button. The second succeeds and closes.',
  code: "action: { id: 'sync', label: 'Sync', onClick: () => sync() } // reject to offer Retry",
  run({ toast, button, log }) {
    button('Show toast', () => {
      let attempts = 0;
      toast('Changes pending', {
        duration: 0,
        action: {
          id: 'sync',
          label: 'Sync',
          loadingLabel: 'Syncing',
          onClick: () =>
            new Promise<void>((done, fail) =>
              setTimeout(() => {
                log(`attempt ${++attempts}`);
                if (attempts > 1) done();
                else fail(new Error('offline'));
              }, 800),
            ),
        },
      });
    });
  },
});
