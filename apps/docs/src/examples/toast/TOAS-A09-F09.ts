import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F09',
  title: 'Size variants',
  description: 'Small, medium and large toasts.',
  expectedBehavior: 'The width and text size change.',
  code: "toaster.size = 'lg';",
  run({ toast, region, button }) {
    for (const value of ['sm', 'md', 'lg'])
      button(value, () => {
        region.setAttribute('size', value);
        toast(`size: ${value}`, { duration: 2500 });
      });
  },
});
