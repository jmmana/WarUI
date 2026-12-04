import { newRating, actions } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F02',
  'Shared constructable stylesheets',
  'All 25 instances share one parsed CSSStyleSheet and switch themes together.',
  [
    {
      name: 'theme',
      label: 'theme',
      type: 'select',
      default: 'light',
      options: [
        { value: 'light', label: 'light' },
        { value: 'dark', label: 'dark' },
      ],
    },
  ],
  [['value', '3']],
  {
    configure: () => [['value', '3']],
    wire: (element, out) => {
      const list = element.ownerDocument.createElement('div');
      element.parentElement?.append(list);
      actions(element, [
        [
          'Render 25 Ratings',
          async () => {
            const start = performance.now();
            list.replaceChildren();
            const all = Array.from({ length: 25 }, (_, i) =>
              newRating(element, { value: i % 6 }),
            );
            list.append(...all);
            await Promise.all(all.map((rating) => rating.updateComplete));
            const sheets = new Set(
              all.flatMap((rating) => [
                ...(rating.shadowRoot?.adoptedStyleSheets ?? []),
              ]),
            );
            const inline = all.filter((rating) =>
              rating.shadowRoot?.querySelector('style'),
            ).length;
            out(
              `${sheets.size} shared CSSStyleSheet, ${inline} inline style tags, mounted in ${(performance.now() - start).toFixed(1)} ms`,
            );
          },
        ],
      ]);
      out('Click "Render 25 Ratings"');
    },
  },
);
