import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F01',
  'RTL direction and arrow mirroring',
  'Renders cleanly in ltr and rtl; ArrowLeft and ArrowRight follow the reading direction and the value updates.',
  [choice('dir', 'dir', 'rtl', ['auto', 'ltr', 'rtl'])],
  [
    ['dir', 'rtl'],
    ['default-value', '2'],
  ],
  {
    configure: (values) => [
      ['dir', String(values.dir ?? 'rtl')],
      ['default-value', '2'],
    ],
    wire: (element, out) => {
      element.addEventListener('keydown', (event) => {
        const key = (event as KeyboardEvent).key;
        if (key.startsWith('Arrow'))
          out(`${key} on dir=${element.getAttribute('dir')}`);
      });
    },
  },
);
