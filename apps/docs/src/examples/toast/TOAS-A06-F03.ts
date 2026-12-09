import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F03',
  title: 'Placement-Derived Motion Direction',
  description: 'The slide direction follows the position.',
  expectedBehavior:
    'Right positions enter from the right, left from the left, centre from top or bottom.',
  code: "toaster.position = 'top-center';",
  run({ toast, region, button }) {
    for (const value of ['top-center', 'bottom-start', 'bottom-end'])
      button(value, () => {
        region.setAttribute('position', value);
        toast(`position: ${value}`, { duration: 2500 });
      });
  },
});
