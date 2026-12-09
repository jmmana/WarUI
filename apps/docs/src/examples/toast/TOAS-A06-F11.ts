import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F11',
  title: 'App-Level Motion Policy Override',
  description: 'Let your app override the system motion setting.',
  expectedBehavior:
    'reduce never animates, full always does, system follows the device.',
  code: '<war-toaster motion="reduce"></war-toaster>',
  run({ toast, region, button }) {
    for (const value of ['system', 'reduce', 'full'])
      button(value, () => {
        region.setAttribute('motion', value);
        toast(`motion: ${value}`, { duration: 2500 });
      });
  },
});
