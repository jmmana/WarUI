import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F10',
  title: 'Density variants',
  description: 'Compact to spacious padding.',
  expectedBehavior: 'The padding changes.',
  code: "toaster.density = 'compact';",
  run({ toast, region, button }) {
    for (const value of ['compact', 'comfortable', 'spacious'])
      button(value, () => {
        region.setAttribute('density', value);
        toast(`density: ${value}`, { duration: 2500 });
      });
  },
});
