import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F11',
  'Remount',
  'A remounted rating keeps its props and emits war-change once.',
  [check('remount', 'Unmount / Remount', false)],
  [['default-value', '2']],
  {
    configure: (values) => [['default-value', '2']],
    wire: (element, out) => {
      const parent = element.parentElement;
      element.remove();
      parent?.prepend(element);
      out('Remounted');
    },
  },
);
