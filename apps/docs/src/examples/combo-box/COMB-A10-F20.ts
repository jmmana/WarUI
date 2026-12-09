import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F20',
  'Tailwind and utility CSS compatibility',
  'Default styles live in the war-components layer, so unlayered utility CSS wins without !important.',
  [],
  {
    setup: (box) => {
      const style = box.ownerDocument.createElement('style');
      style.textContent = '.util{border-radius:1rem;border-color:teal}';
      queueMicrotask(() => box.before(style));
      Object.assign(box, { classNames: { base: 'util', input: 'util' } });
    },
  },
);
