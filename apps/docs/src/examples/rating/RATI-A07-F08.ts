import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F08',
  'Localized accessible item labels',
  'Switching locale updates the item accessible labels at once without losing the value.',
  [choice('locale', 'locale', 'es', ['en', 'es'])],
  [
    ['locale', 'es'],
    ['default-value', '3'],
  ],
  {
    configure: (values) => [
      ['locale', String(values.locale ?? 'es')],
      ['default-value', '3'],
    ],
    wire: (element, out) => {
      const show = () => {
        const labels = [
          ...(element.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? []),
        ].map((item) => item.dataset.label);
        out(`ARIA item labels: ${labels.join(' | ')}`);
      };
      const ready = (element as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
      void ready.then(show);
      element.addEventListener('war-change', () => void ready.then(show));
    },
  },
);
