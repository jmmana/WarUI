import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F14',
  'Part-based styling with ::part',
  '::part reaches the input, the toggle and the options.',
  [],
  {
    setup: (box) => {
      box.classList.add('demo');
      const style = box.ownerDocument.createElement('style');
      style.textContent =
        '.demo::part(input){font-style:italic}.demo::part(toggle){border-radius:999px}.demo::part(option){text-transform:uppercase}';
      queueMicrotask(() => box.before(style));
    },
  },
);
