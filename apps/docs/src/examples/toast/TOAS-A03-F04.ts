import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F04',
  title: 'Action-Triggered Dismissal Policy',
  description:
    'Choose per action whether it closes the toast, keeps it, or waits for the work.',
  expectedBehavior:
    'Pin keeps the toast. Save closes it only after one second of work. Close closes it at once.',
  code: "toast('Draft', { actions: [\n  { id: 'pin', label: 'Pin', dismiss: 'never' },\n  { id: 'save', label: 'Save', dismiss: 'after-resolve', onClick: () => save() },\n  { id: 'close', label: 'Close', dismiss: 'always' },\n] });",
  run({ toast, button, log }) {
    button(
      'Show toast',
      () =>
        void toast('Draft', {
          duration: 0,
          actions: [
            {
              id: 'pin',
              label: 'Pin',
              dismiss: 'never',
              onClick: () => log('pinned'),
            },
            {
              id: 'save',
              label: 'Save',
              dismiss: 'after-resolve',
              loadingLabel: 'Saving',
              onClick: () => new Promise((done) => setTimeout(done, 1000)),
            },
            { id: 'close', label: 'Close', dismiss: 'always' },
          ],
        }).closed.then(({ reason }) => log(`closed: ${reason}`)),
    );
  },
});
