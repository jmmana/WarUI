import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F15',
  title: 'Query API and store subscription',
  description: 'Read immutable snapshots and subscribe to changes.',
  expectedBehavior: 'The log shows the current list after each change.',

  code: 'toast.subscribe(() => console.log(toast.getSnapshot()));',
  run({ toast, button, log }) {
    toast.subscribe(() =>
      log(
        `now: ${toast
          .getSnapshot()
          .map((t) => `${t.message} (${t.state})`)
          .join(', ')}`,
      ),
    );
    let count = 0;
    button('Add', () => toast(`Item ${++count}`));
  },
});
