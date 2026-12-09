import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F14',
  title: 'Screen-reader-friendly duplicate suppression',
  description: 'Repeats update one toast, so it is not read as many.',
  expectedBehavior: 'One toast with a counter instead of a pile.',
  code: "toast('Offline', { dedupeKey: 'net', dedupeStrategy: 'count' });",
  run({ toast, button }) {
    button('Repeat', () =>
      toast.warning('Connection unstable', {
        dedupeKey: 'net',
        dedupeStrategy: 'count',
        duration: 6000,
      }),
    );
  },
});
