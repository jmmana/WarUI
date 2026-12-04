import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F01',
  'Fast rendering across large scales',
  'Renders all items cleanly for max 5, 10 and 20 and updates the selection immediately.',
  [
    {
      name: 'max',
      label: 'max',
      type: 'select',
      default: '10',
      options: [
        { value: '5', label: '5' },
        { value: '10', label: '10' },
        { value: '20', label: '20' },
      ],
    },
  ],
  [
    ['max', '10'],
    ['value', '7'],
  ],
  {
    configure: (values) => [
      ['max', String(values.max ?? '10')],
      ['value', '7'],
    ],
    wire: (element, out) => {
      const start = performance.now();
      void (
        element as HTMLElement & { updateComplete: Promise<unknown> }
      ).updateComplete.then(() =>
        out(
          `Rendered ${element.shadowRoot?.querySelectorAll('.item').length ?? 0} items in ${(performance.now() - start).toFixed(1)} ms`,
        ),
      );
    },
  },
);
