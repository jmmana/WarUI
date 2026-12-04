import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F02',
  'Localized rating labels',
  'Item, group and readout labels update into the selected locale; regional tags use their base dictionary and unknown tags fall back to English.',
  [choice('locale', 'locale', 'es', ['en', 'es', 'fr', 'de', 'ar', 'ja'])],
  [
    ['locale', 'es'],
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['locale', String(values.locale ?? 'es')],
      ['default-value', '3'],
      ['show-label', true],
    ],
    wire: (element, out) => {
      const show = () => {
        const base = element.shadowRoot?.querySelector('.base');
        out(
          `${base?.getAttribute('aria-label')} · ${base?.getAttribute('aria-valuetext')}`,
        );
      };
      element.addEventListener('war-change', () =>
        void (element as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(show),
      );
      void (element as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(show);
    },
  },
);
