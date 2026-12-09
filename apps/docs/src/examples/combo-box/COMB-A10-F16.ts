import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F16',
  'Motion tokens and reduced-motion support',
  'Motion durations are tokens and are dropped when reduced motion is requested.',
  [['animated', true]],
  {
    setup: (box) => {
      box.classList.add('demo');
      const style = box.ownerDocument.createElement('style');
      style.textContent = '.demo{--war-motion-duration:600ms}';
      queueMicrotask(() => box.before(style));
    },
  },
);
