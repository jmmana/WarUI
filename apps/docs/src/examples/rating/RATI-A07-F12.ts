import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F12',
  'Global locale inheritance',
  'The first rating follows the provider locale; the second keeps its explicit locale="en".',
  [choice('locale', 'provider locale', 'fr', ['en', 'es', 'fr'])],
  [
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: () => [
      ['default-value', '3'],
      ['show-label', true],
    ],
    wire: (element, out, values) => {
      element.parentElement?.setAttribute('lang', String(values.locale ?? 'fr'));
      const pinned = element.ownerDocument.createElement('war-rating');
      pinned.setAttribute('locale', 'en');
      pinned.setAttribute('default-value', '3');
      pinned.setAttribute('show-label', '');
      element.after(pinned);
      const describe = (rating: Element) =>
        rating.shadowRoot
          ?.querySelector('.base')
          ?.getAttribute('aria-valuetext');
      setTimeout(
        () =>
          out(
            `Inheriting: ${describe(element)} · Explicit en: ${describe(pinned)}`,
          ),
        50,
      );
    },
  },
);
