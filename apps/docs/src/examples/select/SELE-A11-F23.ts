import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F23',
  'Custom focus return target',
  'After Escape, focus moves to the Next button instead of the trigger.',
  {
    options: cities,
    setup: (el, target) => {
      const next = target.ownerDocument.createElement('button');
      next.textContent = 'Next';
      target.append(next);
      el.returnFocus = next;
    },
  },
);
