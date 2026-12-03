import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F10',
  'Scroll container',
  'Selecting inside a scrolled container works without jumps.',
  [],
  [['default-value', '0']],
  {
    configure: (values) => [],
    wire: (element) => {
      const box = element.ownerDocument.createElement('div');
      box.style.cssText =
        'overflow:auto;block-size:6rem;border:1px solid currentColor';
      const spacer = element.ownerDocument.createElement('div');
      spacer.style.blockSize = '8rem';
      element.parentElement?.insertBefore(box, element);
      box.append(spacer, element);
      box.scrollTop = 40;
    },
  },
);
