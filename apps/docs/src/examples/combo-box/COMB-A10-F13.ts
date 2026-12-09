import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F13',
  'State data attributes as styling hooks',
  'Host attributes such as data-open, data-has-value and data-invalid are styling hooks.',
  [],
  {
    setup: (box) => {
      box.classList.add('demo');
      const style = box.ownerDocument.createElement('style');
      style.textContent =
        '.demo[data-open]{outline:2px dashed}.demo[data-has-value]{--war-color-border:var(--war-color-success)}';
      queueMicrotask(() => box.before(style));
    },
  },
);
