import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F10',
  'Locale-independent layout',
  'Items and label stay aligned across en, de and es with no horizontal overflow, even in a narrow container.',
  [choice('locale', 'locale', 'de', ['en', 'de', 'es'])],
  [
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['locale', String(values.locale ?? 'de')],
      ['default-value', '3'],
      ['show-label', true],
    ],
    props: () => ({
      tooltips: ['', '', 'Ausgezeichnete Qualität und sehr gute Verarbeitung'],
    }),
    wire: (element, out) => {
      const parent = element.parentElement;
      if (parent) parent.style.maxInlineSize = '16rem';
      const check = () =>
        out(
          `Overflow check: ${element.scrollWidth > element.clientWidth + 1 ? 'overflow' : 'none'}`,
        );
      setTimeout(check, 0);
      element.addEventListener('war-change', () => setTimeout(check, 0));
    },
  },
);
