import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F06',
  'Size comparison',
  'sm, md and lg render side by side with independent selection.',
  [],
  [['size', 'md']],
  {
    configure: (values) => [['size', 'md']],
    wire: (element) => {
      for (const size of ['sm', 'lg']) {
        const other = element.cloneNode() as HTMLElement;
        other.setAttribute('size', size);
        element.parentElement?.insertBefore(other, element.nextSibling);
      }
    },
  },
);
