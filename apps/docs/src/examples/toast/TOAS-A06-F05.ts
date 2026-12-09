import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F05',
  title: 'Duration Tokens',
  description: 'Set how long enter and exit take.',
  expectedBehavior: 'Slow takes a second each way; Fast is the default.',
  code: '<war-toaster enter-duration="900" exit-duration="900"></war-toaster>',
  run({ toast, store, region, button }) {
    for (const [label, ms] of [
      ['Slow', 900],
      ['Fast', 150],
    ] as const)
      button(label, () => {
        region.setAttribute('enter-duration', String(ms));
        region.setAttribute('exit-duration', String(ms));
        store.configure({ enterDuration: ms, exitDuration: ms });
        setTimeout(() => toast(label, { duration: 2000 }));
      });
  },
});
