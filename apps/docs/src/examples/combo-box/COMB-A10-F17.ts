import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F17',
  'Portalled popup theme inheritance',
  'A top-layer list is not clipped and still takes the theme tokens of its field.',
  [['strategy', 'top-layer']],
  {
    setup: (box) => {
      box.classList.add('demo');
      const style = box.ownerDocument.createElement('style');
      style.textContent =
        '.demo{--war-color-surface:var(--war-color-primary);--war-color-on-surface:var(--war-color-on-primary)}';
      queueMicrotask(() => box.before(style));
    },
  },
);
